// Textes de l'interface dans les 3 langues. TODO(D) : compléter / corriger l'arabe.
export const LANGS = { fr: "Français", ar: "العربية", en: "English" };

export const CATEGORIES = ["politique", "economie", "societe", "sport", "culture", "tech", "monde", "autre"];

export const STRINGS = {
  fr: {
    title: "L'essentiel de l'actu marocaine", all: "Tout", feed: "Fil", digest: "Digest du jour",
    fast: "Rapide", ai: "IA", sources: "Sources", noSummary: "Résumé pas encore disponible dans cette langue.",
    loading: "Chargement…", error: "Impossible de charger les actualités.",
    cat: { politique: "Politique", economie: "Économie", societe: "Société", sport: "Sport",
           culture: "Culture", tech: "Tech", monde: "Monde", autre: "Autre" },
  },
  ar: {
    title: "خلاصة الأخبار المغربية", all: "الكل", feed: "الأخبار", digest: "ملخص اليوم",
    fast: "سريع", ai: "ذكاء اصطناعي", sources: "المصادر", noSummary: "الملخص غير متوفر بعد بهذه اللغة.",
    loading: "جار التحميل…", error: "تعذر تحميل الأخبار.",
    cat: { politique: "سياسة", economie: "اقتصاد", societe: "مجتمع", sport: "رياضة",
           culture: "ثقافة", tech: "تكنولوجيا", monde: "العالم", autre: "أخرى" },
  },
  en: {
    title: "Moroccan news, in short", all: "All", feed: "Feed", digest: "Today's digest",
    fast: "Fast", ai: "AI", sources: "Sources", noSummary: "Summary not available in this language yet.",
    loading: "Loading…", error: "Could not load the news.",
    cat: { politique: "Politics", economie: "Economy", societe: "Society", sport: "Sport",
           culture: "Culture", tech: "Tech", monde: "World", autre: "Other" },
  },
};
