/**
 * Logique pure (sans React) : validation des réponses de l'API,
 * reconstruction de summaries[mode][langue] et choix du résumé à afficher.
 * Testée dans stories.test.ts.
 */
import {
  LANGUAGES,
  isCategory,
  isLanguage,
  isMode,
  type Language,
  type LocalizedTitle,
  type Mode,
  type ResolvedSummary,
  type SourceLink,
  type Story,
  type StoryOut,
} from "../types/story";

// ---------- Validation ----------

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const isStringArray = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === "string");

function isSourceLink(v: unknown): v is SourceLink {
  return (
    isRecord(v) &&
    typeof v.source === "string" &&
    typeof v.title === "string" &&
    typeof v.url === "string" &&
    isLanguage(v.language)
  );
}

export function isStoryOut(v: unknown): v is StoryOut {
  return (
    isRecord(v) &&
    typeof v.id === "string" &&
    typeof v.title === "string" &&
    (v.title_language === undefined || isLanguage(v.title_language)) &&
    isCategory(v.category) &&
    typeof v.created_at === "string" &&
    isStringArray(v.sources) &&
    Array.isArray(v.languages) &&
    v.languages.every(isLanguage) &&
    isLanguage(v.language) &&
    isMode(v.mode) &&
    (v.summary === null || typeof v.summary === "string") &&
    (v.links === undefined || (Array.isArray(v.links) && v.links.every(isSourceLink)))
  );
}

/** Vérifie une liste de StoryOut ; lève une erreur au premier élément invalide. */
export function parseStoryOutList(data: unknown): StoryOut[] {
  if (!Array.isArray(data)) throw new Error("La réponse n'est pas une liste");
  return data.map((item, i) => {
    if (!isStoryOut(item)) throw new Error(`Élément ${i} invalide`);
    return { ...item, links: item.links ?? [] };
  });
}

// ---------- Reconstruction de summaries[mode][langue] ----------

export interface StoryOutPage {
  language: Language;
  mode: Mode;
  items: StoryOut[];
}

/**
 * Fusionne les réponses de l'API pour chaque couple (langue, mode) en une
 * liste de Story avec summaries[mode][langue].
 *
 * L'API remplace un résumé IA manquant par le résumé Rapide de la même langue :
 * si les deux textes sont identiques, on considère que l'IA manque, pour que
 * l'interface puisse signaler le repli au lieu de le cacher.
 */
export function buildStories(pages: StoryOutPage[]): Story[] {
  const byId = new Map<string, Story>();
  const order: string[] = [];

  // Les pages "fast" d'abord, pour pouvoir détecter le repli côté serveur.
  const sorted = [...pages].sort((a, b) => (a.mode === b.mode ? 0 : a.mode === "fast" ? -1 : 1));

  for (const page of sorted) {
    for (const out of page.items) {
      let story = byId.get(out.id);
      if (!story) {
        story = {
          id: out.id,
          title: out.title,
          titles: {},
          category: out.category,
          createdAt: out.created_at,
          sources: out.sources,
          languages: out.languages,
          links: out.links,
          summaries: {},
        };
        byId.set(out.id, story);
        order.push(out.id);
      }
      if (story.links.length === 0 && out.links.length > 0) story.links = out.links;
      story.titles[page.language] ??= {
        text: out.title,
        language: out.title_language ?? guessScriptLanguage(out.title) ?? titleLanguage(story),
      };

      const text = out.summary?.trim();
      if (!text) continue;
      // Repli serveur IA → Rapide : signalé par le mode réel (API ≥ 1.0),
      // ou à défaut par un texte identique au résumé Rapide.
      if (page.mode === "ai" && (out.mode !== page.mode || story.summaries.fast?.[page.language] === text)) continue;
      (story.summaries[page.mode] ??= {})[page.language] = text;
    }
  }

  // Ordre de l'API (la première page qui contient l'événement)
  return order.map((id) => byId.get(id)!);
}

// ---------- Choix du résumé ----------

const otherMode = (m: Mode): Mode => (m === "fast" ? "ai" : "fast");

/** Langues à essayer après la langue demandée : celles des articles, puis les autres. */
function fallbackLanguages(story: Story, wanted: Language): Language[] {
  const rest = [...story.languages, ...LANGUAGES];
  return [...new Set(rest)].filter((l) => l !== wanted);
}

/**
 * Le résumé à afficher pour (mode, langue), avec repli :
 * 1. même mode, même langue
 * 2. autre mode, même langue           → fallback "mode"
 * 3. même mode, autre langue           → fallback "language"
 * 4. autre mode, autre langue          → fallback "both"
 * Avec lockMode (vue Comparer), on ne change jamais de mode.
 */
export function resolveSummary(
  story: Story,
  mode: Mode,
  language: Language,
  { lockMode = false }: { lockMode?: boolean } = {},
): ResolvedSummary | null {
  const get = (m: Mode, l: Language) => story.summaries[m]?.[l];

  const exact = get(mode, language);
  if (exact) return { text: exact, mode, language, fallback: "none" };

  const alt = otherMode(mode);
  if (!lockMode) {
    const sameLang = get(alt, language);
    if (sameLang) return { text: sameLang, mode: alt, language, fallback: "mode" };
  }

  const others = fallbackLanguages(story, language);
  for (const l of others) {
    const t = get(mode, l);
    if (t) return { text: t, mode, language: l, fallback: "language" };
  }
  if (!lockMode) {
    for (const l of others) {
      const t = get(alt, l);
      if (t) return { text: t, mode: alt, language: l, fallback: "both" };
    }
  }
  return null;
}

const hasAnySummary = (s: Story) => Object.values(s.summaries).some((byLang) => byLang && Object.keys(byLang).length > 0);

/**
 * Combien d'événements passent en repli pour ce (mode, langue) : ceux qui ont
 * des résumés, mais pas celui-ci. Un événement sans aucun résumé ne compte pas,
 * puisque changer de mode n'y changerait rien.
 */
export function countMissing(stories: Story[], mode: Mode, language: Language): number {
  return stories.filter((s) => hasAnySummary(s) && !s.summaries[mode]?.[language]).length;
}

// ---------- Petites aides d'affichage ----------

export const dirOf = (language: Language): "rtl" | "ltr" => (language === "ar" ? "rtl" : "ltr");

/** Langue d'un texte libre (titre) : arabe si l'écriture est arabe. */
export function guessScriptLanguage(text: string): Language | undefined {
  return /[\u0600-\u06FF\u0750-\u077F]/.test(text) ? "ar" : undefined;
}

/** N'accepte que des liens http(s) : pas de javascript:, data:, etc. */
export function safeExternalUrl(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/** Temps de lecture estimé, en minutes (au moins 1). */
export function readingMinutes(texts: string[], wordsPerMinute = 200): number {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMinute));
}

/**
 * Langue d'un titre, pour poser lang/dir uniquement sur le texte arabe :
 * écriture arabe → "ar", sinon la première langue latine des articles.
 */
export function titleLanguage(story: Pick<Story, "title" | "languages">): Language {
  if (guessScriptLanguage(story.title) === "ar") return "ar";
  return story.languages.find((l) => l !== "ar") ?? "fr";
}

/** Le titre à afficher pour une langue d'interface : celui que l'API a renvoyé pour elle, sinon le titre de référence. */
export function localTitle(story: Pick<Story, "title" | "titles" | "languages">, language: Language): LocalizedTitle {
  return story.titles[language] ?? { text: story.title, language: titleLanguage(story) };
}

export const wordCount = (text: string): number => text.split(/\s+/).filter(Boolean).length;

/** Couverture d'un événement : sources distinctes, puis nombre d'articles. */
const coverage = (s: Story): [number, number] => [new Set(s.sources).size, s.links.length];

/**
 * Ordre du fil : la une est l'événement le plus couvert qui a un résumé ;
 * viennent ensuite les autres dans l'ordre de l'API, et en dernier ceux qui
 * n'ont encore aucun résumé.
 */
export function arrangeFeed(stories: Story[], mode: Mode, language: Language): { lead: Story | null; rest: Story[] } {
  const withSummary = stories.filter((s) => resolveSummary(s, mode, language));
  const without = stories.filter((s) => !withSummary.includes(s));
  let lead: Story | null = null;
  for (const s of withSummary) {
    if (!lead) {
      lead = s;
      continue;
    }
    const [a, b] = coverage(s);
    const [la, lb] = coverage(lead);
    if (a > la || (a === la && b > lb)) lead = s;
  }
  return { lead, rest: [...withSummary.filter((s) => s !== lead), ...without] };
}

/** Découpe un résumé en phrases (ponctuation latine et arabe). */
export function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?؟…])\s+/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

export interface LeadBlocks {
  /** Chapeau : le résumé du mode choisi (avec repli). */
  standfirst: ResolvedSummary | null;
  /** « Ce qu'il faut retenir » : phrases clés du résumé extractif, si elles apportent quelque chose. */
  points: { language: Language; items: string[] } | null;
}

/**
 * Contenu structuré de la une.
 * - Mode IA : chapeau = résumé IA ; points clés = phrases du résumé Rapide (TextRank).
 * - Mode Rapide : chapeau = première phrase ; points clés = les phrases suivantes.
 * Les points clés sont omis s'ils répéteraient le chapeau ou s'il y en a moins de 2.
 */
export function leadBlocks(story: Story, mode: Mode, language: Language): LeadBlocks {
  const standfirst = resolveSummary(story, mode, language);
  if (!standfirst) return { standfirst: null, points: null };

  if (standfirst.mode === "fast") {
    const sentences = splitSentences(standfirst.text);
    if (sentences.length < 3) return { standfirst, points: null };
    return {
      standfirst: { ...standfirst, text: sentences[0]! },
      points: { language: standfirst.language, items: sentences.slice(1) },
    };
  }

  const extractive = resolveSummary(story, "fast", language, { lockMode: true });
  const items = extractive ? splitSentences(extractive.text) : [];
  if (!extractive || items.length < 2 || extractive.text === standfirst.text) return { standfirst, points: null };
  return { standfirst, points: { language: extractive.language, items } };
}

export interface FrontPageLayout {
  /** La une, au centre. */
  lead: Story | null;
  /** Deuxième événement, en tête de la colonne de droite. */
  second: Story | null;
  /** Deux encadrés sous le deuxième événement. */
  boxes: Story[];
  /** Colonne « En bref » à gauche (vide si trop peu d'événements). */
  briefs: Story[];
  /** Rangées de 4 sous la une. */
  grid: Story[];
}

/**
 * Répartit les événements sur la une, du plus important au moins important :
 * la une → la colonne de droite → 2 encadrés → une rangée de 4 → « En bref ».
 * « En bref » n'apparaît que s'il reste au moins 2 événements ; le surplus
 * (au-delà de maxBriefs) prolonge la grille.
 */
export function layoutFrontPage(
  stories: Story[],
  mode: Mode,
  language: Language,
  { gridRow = 4, maxBriefs = 6 }: { gridRow?: number; maxBriefs?: number } = {},
): FrontPageLayout {
  const { lead, rest } = arrangeFeed(stories, mode, language);
  if (!lead) return { lead: null, second: null, boxes: [], briefs: [], grid: rest };
  const [second = null, ...afterSecond] = rest;
  const boxes = afterSecond.slice(0, 2);
  const remaining = afterSecond.slice(2);
  const firstRow = remaining.slice(0, gridRow);
  const pool = remaining.slice(gridRow);
  const briefs = pool.length >= 2 ? pool.slice(0, maxBriefs) : [];
  return { lead, second, boxes, briefs, grid: [...firstRow, ...pool.slice(briefs.length)] };
}

/** Petit hachage stable (FNV-1a) pour varier les visuels générés d'un événement à l'autre. */
export function stableHash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
