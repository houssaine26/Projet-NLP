import { useCallback, useEffect, useMemo, useState } from "react";
import { isCategory, isLanguage, isMode, type Category, type Language, type Mode, type Story } from "../types/story";

export type View = "feed" | "compare";

export interface StoryFilters {
  lang: Language;
  mode: Mode;
  category: Category | null;
  view: View;
}

const DEFAULTS: StoryFilters = { lang: "fr", mode: "ai", category: null, view: "feed" };
const STORAGE_KEY = "newshub:prefs";

/** Lit les filtres : d'abord l'URL (?lang=ar&mode=fast&cat=sport&view=compare), puis les préférences. */
function readInitial(): StoryFilters {
  let saved: Partial<StoryFilters> = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Partial<StoryFilters>;
  } catch {
    /* préférences illisibles : on ignore */
  }
  const q = new URLSearchParams(window.location.search);
  const lang = q.get("lang") ?? saved.lang;
  const mode = q.get("mode") ?? saved.mode;
  const cat = q.get("cat");
  const view = q.get("view");
  return {
    lang: isLanguage(lang) ? lang : DEFAULTS.lang,
    mode: isMode(mode) ? mode : DEFAULTS.mode,
    category: isCategory(cat) ? cat : null,
    view: view === "compare" ? "compare" : "feed",
  };
}

/** Filtres de la page, synchronisés avec l'URL (partageable) et localStorage (langue, mode). */
export function useStoryFilters() {
  const [filters, setFilters] = useState<StoryFilters>(readInitial);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const set = (k: string, v: string | null, def: string | null) => (v && v !== def ? q.set(k, v) : q.delete(k));
    set("lang", filters.lang, DEFAULTS.lang);
    set("mode", filters.mode, DEFAULTS.mode);
    set("cat", filters.category, null);
    set("view", filters.view, DEFAULTS.view);
    const search = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lang: filters.lang, mode: filters.mode }));
    } catch {
      /* stockage indisponible (navigation privée) */
    }
  }, [filters]);

  const update = useCallback(<K extends keyof StoryFilters>(key: K, value: StoryFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
  }, []);

  return {
    ...filters,
    setLang: useCallback((v: Language) => update("lang", v), [update]),
    setMode: useCallback((v: Mode) => update("mode", v), [update]),
    setCategory: useCallback((v: Category | null) => update("category", v), [update]),
    setView: useCallback((v: View) => update("view", v), [update]),
  };
}

/** Événements de la catégorie choisie + nombre d'événements par catégorie. */
export function useFilteredStories(stories: Story[], category: Category | null) {
  return useMemo(() => {
    const counts: Partial<Record<Category, number>> = {};
    for (const s of stories) counts[s.category] = (counts[s.category] ?? 0) + 1;
    const visible = category ? stories.filter((s) => s.category === category) : stories;
    return { visible, counts };
  }, [stories, category]);
}
