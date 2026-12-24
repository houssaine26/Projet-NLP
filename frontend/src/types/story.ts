/**
 * Types du frontend, calqués sur le contrat backend :
 * - core/domain.py          → Language, Category, Mode, SummaryMatrix
 * - backend/app/api/schemas → StoryOut, SourceLink (réponse de /api/stories et /api/digest/today)
 * Ne pas changer ces valeurs sans changer le backend (et inversement).
 */

export const LANGUAGES = ["fr", "ar", "en"] as const;
export type Language = (typeof LANGUAGES)[number];

export const CATEGORIES = [
  "politique",
  "economie",
  "societe",
  "sport",
  "culture",
  "tech",
  "monde",
  "autre",
] as const;
export type Category = (typeof CATEGORIES)[number];

/** fast = extractif (TextRank) ; ai = abstractif (mT5). */
export const MODES = ["fast", "ai"] as const;
export type Mode = (typeof MODES)[number];

/** schemas.SourceLink : un article d'origine d'un événement. */
export interface SourceLink {
  source: string;
  title: string;
  url: string;
  language: Language;
}

/**
 * schemas.StoryOut : un événement avec UN résumé, déjà choisi par l'API
 * selon ?lang= et ?mode=. Si le résumé IA manque, l'API renvoie le résumé
 * Rapide à la place et `mode` vaut alors "fast" (mode RÉEL du résumé) ;
 * si rien n'existe dans la langue, summary vaut null.
 * Le titre est celui d'un article dans la langue demandée s'il en existe un.
 */
export interface StoryOut {
  id: string;
  title: string;
  /** Langue réelle du titre. Absent des anciennes versions de l'API (< 1.0). */
  title_language?: Language;
  category: Category;
  created_at: string; // datetime ISO 8601
  sources: string[];
  languages: Language[];
  /** Langue du résumé renvoyé. */
  language: Language;
  /** Mode réel du résumé renvoyé ("fast" quand le résumé IA manque). */
  mode: Mode;
  summary: string | null;
  links: SourceLink[];
  /** Photo hébergée par la source et nom de cette source (crédit). */
  image_url?: string | null;
  image_source?: string | null;
}

/** Même forme que core.domain.Story.summaries : summaries[mode][langue]. */
export type SummaryMatrix = { [M in Mode]?: { [L in Language]?: string } };

/**
 * Vue client d'un événement : tous les résumés connus, reconstruits à partir
 * des réponses de l'API pour chaque couple (langue, mode).
 */
/** Un titre et sa langue réelle. */
export interface LocalizedTitle {
  text: string;
  language: Language;
}

export interface Story {
  id: string;
  /** Titre de référence (première réponse reçue). */
  title: string;
  /** Titre renvoyé par l'API pour chaque langue d'interface demandée. */
  titles: { [L in Language]?: LocalizedTitle };
  category: Category;
  createdAt: string;
  sources: string[];
  languages: Language[];
  links: SourceLink[];
  summaries: SummaryMatrix;
  /** Photo d'un des articles (lien direct vers la source), si elle existe. */
  imageUrl?: string | null;
  imageSource?: string | null;
}

/** Pourquoi le résumé affiché n'est pas celui demandé. */
export type FallbackKind = "none" | "mode" | "language" | "both";

export interface ResolvedSummary {
  text: string;
  mode: Mode;
  language: Language;
  fallback: FallbackKind;
}

export const isLanguage = (v: unknown): v is Language =>
  typeof v === "string" && (LANGUAGES as readonly string[]).includes(v);
export const isCategory = (v: unknown): v is Category =>
  typeof v === "string" && (CATEGORIES as readonly string[]).includes(v);
export const isMode = (v: unknown): v is Mode =>
  typeof v === "string" && (MODES as readonly string[]).includes(v);
