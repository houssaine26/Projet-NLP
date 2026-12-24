import { describe, expect, it } from "vitest";
import { mockDigest, mockListStories } from "../mocks/stories.mock";
import { LANGUAGES, MODES, type Story, type StoryOut } from "../types/story";
import {
  arrangeFeed,
  leadBlocks,
  layoutFrontPage,
  localTitle,
  buildStories,
  countMissing,
  parseStoryOutList,
  resolveSummary,
  safeExternalUrl,
  titleLanguage,
} from "./stories";

const allPages = () =>
  LANGUAGES.flatMap((language) => MODES.map((mode) => ({ language, mode, items: mockListStories(language, mode) })));

const story = (summaries: Story["summaries"], languages: Story["languages"] = ["fr"]): Story => ({
  id: "s",
  title: "t",
  category: "autre",
  createdAt: new Date().toISOString(),
  sources: [],
  languages,
  links: [],
  titles: {},
  summaries,
});

describe("buildStories", () => {
  it("reconstruit summaries[mode][langue] depuis les 6 réponses de l'API", () => {
    const stories = buildStories(allPages());
    const bam = stories.find((s) => s.id === "demo-taux-directeur")!;
    for (const m of MODES) for (const l of LANGUAGES) expect(bam.summaries[m]?.[l]).toBeTruthy();
  });

  it("ne prend pas le repli IA → Rapide du serveur pour un vrai résumé IA", () => {
    const stories = buildStories(allPages());
    const barrages = stories.find((s) => s.id === "demo-barrages")!;
    expect(barrages.summaries.fast?.ar).toBeTruthy();
    expect(barrages.summaries.ai?.ar).toBeUndefined();
  });

  it("garde l'ordre de l'API", () => {
    const ids = buildStories(allPages()).map((s) => s.id);
    expect(ids).toEqual(mockListStories("fr", "fast").map((s) => s.id));
  });
});

describe("resolveSummary", () => {
  it("renvoie le résumé exact quand il existe", () => {
    const r = resolveSummary(story({ ai: { fr: "IA fr" }, fast: { fr: "Rapide fr" } }), "ai", "fr");
    expect(r).toMatchObject({ text: "IA fr", fallback: "none" });
  });

  it("change de mode avant de changer de langue", () => {
    const r = resolveSummary(story({ fast: { ar: "سريع" }, ai: { fr: "IA fr" } }), "ai", "ar");
    expect(r).toMatchObject({ mode: "fast", language: "ar", fallback: "mode" });
  });

  it("passe à la langue des articles si la langue demandée manque", () => {
    const r = resolveSummary(story({ ai: { en: "AI en", fr: "IA fr" } }, ["fr"]), "ai", "ar");
    expect(r).toMatchObject({ language: "fr", fallback: "language" });
  });

  it("combine les deux replis en dernier recours", () => {
    const r = resolveSummary(story({ fast: { fr: "Rapide fr" } }), "ai", "en");
    expect(r).toMatchObject({ mode: "fast", language: "fr", fallback: "both" });
  });

  it("ne change jamais de mode avec lockMode (vue Comparer)", () => {
    expect(resolveSummary(story({ fast: { fr: "x" } }), "ai", "fr", { lockMode: true })).toBeNull();
  });

  it("renvoie null sans aucun résumé", () => {
    expect(resolveSummary(story({}), "fast", "fr")).toBeNull();
  });
});

describe("countMissing", () => {
  it("compte les événements sans le résumé exact", () => {
    const stories = [story({ ai: { fr: "x" } }), story({ fast: { fr: "y" } })];
    expect(countMissing(stories, "ai", "fr")).toBe(1);
  });

  it("ignore les événements sans aucun résumé", () => {
    expect(countMissing([story({})], "fast", "fr")).toBe(0);
  });
});

describe("parseStoryOutList", () => {
  it("accepte les réponses des mocks (même format que l'API)", () => {
    expect(parseStoryOutList(mockDigest("ar", "ai", 3))).toHaveLength(3);
  });

  it("refuse une catégorie inconnue", () => {
    const bad = { ...mockListStories("fr", "ai")[0], category: "inconnue" } as unknown as StoryOut;
    expect(() => parseStoryOutList([bad])).toThrow();
  });

  it("accepte links absent (valeur par défaut [] côté backend)", () => {
    const { links: _links, ...rest } = mockListStories("fr", "ai")[0]!;
    expect(parseStoryOutList([rest])[0]!.links).toEqual([]);
  });
});

describe("safeExternalUrl", () => {
  it("n'accepte que http(s)", () => {
    expect(safeExternalUrl("https://example.org/a")).toBe("https://example.org/a");
    expect(safeExternalUrl("javascript:alert(1)")).toBeNull();
    expect(safeExternalUrl("pas une url")).toBeNull();
  });
});

describe("arrangeFeed", () => {
  it("met à la une l'événement le plus couvert qui a un résumé, et ceux sans résumé à la fin", () => {
    const stories = buildStories(allPages());
    const { lead, rest } = arrangeFeed(stories, "ai", "fr");
    expect(lead?.id).toBe("demo-taux-directeur");
    expect(rest.at(-1)?.id).toBe("demo-vague-froid");
    expect(rest).toHaveLength(stories.length - 1);
  });

  it("n'a pas de une si aucun événement n'a de résumé", () => {
    expect(arrangeFeed([story({})], "fast", "fr").lead).toBeNull();
  });
});

describe("titleLanguage", () => {
  it("ne marque en arabe que les titres écrits en arabe", () => {
    expect(titleLanguage({ title: "موجة برد", languages: ["ar"] })).toBe("ar");
    expect(titleLanguage({ title: "Tourism arrivals", languages: ["en", "fr"] })).toBe("en");
    expect(titleLanguage({ title: "Titre", languages: ["ar", "fr"] })).toBe("fr");
  });
});

describe("leadBlocks", () => {
  it("mode IA : chapeau IA et points clés issus du résumé extractif", () => {
    const s = story({ ai: { fr: "Synthèse IA." }, fast: { fr: "Phrase un. Phrase deux. Phrase trois." } });
    const { standfirst, points } = leadBlocks(s, "ai", "fr");
    expect(standfirst?.text).toBe("Synthèse IA.");
    expect(points?.items).toEqual(["Phrase un.", "Phrase deux.", "Phrase trois."]);
  });

  it("mode Rapide : première phrase en chapeau, le reste en points", () => {
    const s = story({ fast: { ar: "جملة أولى. جملة ثانية؟ جملة ثالثة." } }, ["ar"]);
    const { standfirst, points } = leadBlocks(s, "fast", "ar");
    expect(standfirst?.text).toBe("جملة أولى.");
    expect(points).toEqual({ language: "ar", items: ["جملة ثانية؟", "جملة ثالثة."] });
  });

  it("pas de points clés s'ils répéteraient le chapeau", () => {
    const s = story({ fast: { fr: "Une phrase. Deux phrases." } });
    expect(leadBlocks(s, "ai", "fr").points).toBeNull();
  });
});

describe("layoutFrontPage", () => {
  const all = () => buildStories(allPages());

  it("remplit la une dans l'ordre d'importance, sans doublon", () => {
    const stories = all();
    const l = layoutFrontPage(stories, "ai", "fr");
    expect(l.lead?.id).toBe("demo-taux-directeur");
    expect(l.second).not.toBeNull();
    expect(l.boxes).toHaveLength(2);
    const ids = [l.lead, l.second, ...l.boxes, ...l.briefs, ...l.grid].map((s) => s!.id);
    expect(new Set(ids).size).toBe(stories.length);
    expect(ids).toHaveLength(stories.length);
  });

  it("n'ouvre pas la colonne En bref avec moins de 2 événements restants", () => {
    const stories = all().slice(0, 8);
    const l = layoutFrontPage(stories, "ai", "fr");
    expect(l.briefs).toEqual([]);
    expect(l.grid.length).toBeGreaterThan(0);
  });

  it("sans une, tout va dans la grille", () => {
    expect(layoutFrontPage([story({})], "ai", "fr")).toMatchObject({ lead: null, grid: [{ id: "s" }] });
  });
});

describe("API 1.0 : titre traduit et mode réel", () => {
  const out = (over: Partial<StoryOut>): StoryOut => ({
    id: "x",
    title: "Titre",
    category: "autre",
    created_at: "2026-12-19T10:00:00Z",
    sources: ["hespress"],
    languages: ["fr", "ar"],
    language: "fr",
    mode: "fast",
    summary: null,
    links: [],
    ...over,
  });

  it("garde le titre renvoyé pour chaque langue, avec sa langue réelle", () => {
    const [s] = buildStories([
      { language: "fr", mode: "fast", items: [out({ title: "Titre", title_language: "fr" })] },
      { language: "ar", mode: "fast", items: [out({ title: "عنوان", title_language: "ar", language: "ar" })] },
      { language: "en", mode: "fast", items: [out({ title: "Titre", title_language: "fr", language: "en" })] },
    ]);
    expect(localTitle(s!, "ar")).toEqual({ text: "عنوان", language: "ar" });
    expect(localTitle(s!, "en")).toEqual({ text: "Titre", language: "fr" });
  });

  it("ignore un résumé IA dont le mode réel est Rapide (repli serveur)", () => {
    const [s] = buildStories([
      { language: "fr", mode: "fast", items: [out({ summary: "Rapide" })] },
      { language: "fr", mode: "ai", items: [out({ mode: "fast", summary: "Rapide, autre forme" })] },
    ]);
    expect(s!.summaries.ai).toBeUndefined();
  });

  it("reste compatible avec l'ancienne API (sans title_language, mode = mode demandé)", () => {
    const [s] = buildStories([
      { language: "fr", mode: "fast", items: [out({ summary: "Même texte" })] },
      { language: "fr", mode: "ai", items: [out({ mode: "ai", summary: "Même texte" })] },
    ]);
    expect(s!.summaries.ai).toBeUndefined();
    expect(localTitle(s!, "fr")).toEqual({ text: "Titre", language: "fr" });
    expect(parseStoryOutList([out({})])).toHaveLength(1);
    expect(() => parseStoryOutList([{ ...out({}), title_language: "de" }])).toThrow();
  });

  it("transmet la photo et sa source, et accepte une API sans image", () => {
    const image = { image_url: "https://img.example.com/a.jpg", image_source: "le360" };
    const [s] = buildStories([{ language: "fr", mode: "fast", items: parseStoryOutList([out(image)]) }]);
    expect(s).toMatchObject({ imageUrl: image.image_url, imageSource: "le360" });
    expect(parseStoryOutList([out({ image_url: null, image_source: null })])).toHaveLength(1);
    expect(() => parseStoryOutList([{ ...out({}), image_url: 3 }])).toThrow();
  });
});
