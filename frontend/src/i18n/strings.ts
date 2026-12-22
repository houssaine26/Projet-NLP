import type { Category, Language, Mode } from "../types/story";

export interface UiStrings {
  locale: string;
  languageName: string;
  appName: string;
  skipToContent: string;
  // En-tête et édition
  tagline: string;
  clocksLabel: string;
  homeTime: string;
  briefsTitle: string;
  visualLabel: string;
  visualCaption: (category: string, sources: string) => string;
  stats: (stories: number, articles: number, sources: number) => string;
  // Contrôles
  language: string;
  summaryMode: string;
  modes: Record<Mode, string>;
  methods: Record<Mode, string>;
  modeHelp: Record<Mode, string>;
  missingInMode: (n: number, mode: string, language: string) => string;
  themeToLight: string;
  themeToDark: string;
  categoriesLabel: string;
  allCategories: string;
  categories: Record<Category, string>;
  view: string;
  viewFeed: string;
  viewCompare: string;
  // Cartes
  articleCount: (n: number) => string;
  sourcesLabel: string;
  readOn: (source: string) => string;
  newTab: string;
  moreSources: (n: number) => string;
  summaryPending: string;
  railTitle: string;
  keyPoints: string;
  fallbackShort: string;
  fallbackMode: (mode: string) => string;
  fallbackLanguage: (language: string) => string;
  fallbackBoth: (mode: string, language: string) => string;
  notAvailable: string;
  words: (n: number) => string;
  compareLede: string;
  // Digest
  digestButton: string;
  digestTitle: string;
  digestMeta: (date: string, minutes: number) => string;
  digestEmpty: string;
  copy: string;
  copied: string;
  copyFailed: string;
  close: string;
  // États
  loading: string;
  emptyTitle: string;
  emptyText: string;
  emptyCategoryText: (category: string) => string;
  showAll: string;
  errorTitle: string;
  errorText: string;
  retry: string;
  demoLabel: string;
  demoText: string;
  demoForced: string;
  dismiss: string;
  // Pied de page
  footer: string;
  licence: string;
  relative: (date: Date) => string;
}

function relativeTime(locale: string, date: Date): string {
  const diffMin = Math.round((date.getTime() - Date.now()) / 60000);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "short" });
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  const diffH = Math.round(diffMin / 60);
  if (Math.abs(diffH) < 24) return rtf.format(diffH, "hour");
  const diffD = Math.round(diffH / 24);
  if (Math.abs(diffD) < 7) return rtf.format(diffD, "day");
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(date);
}

const fr: UiStrings = {
  locale: "fr-MA",
  languageName: "Français",
  appName: "News Hub",
  skipToContent: "Aller aux actualités",
  tagline: "L'actualité marocaine, résumée en deux minutes",
  clocksLabel: "Heure dans le monde",
  homeTime: "Heure de Rabat",
  briefsTitle: "En bref",
  visualLabel: "Visuel généré",
  visualCaption: (c, src) => `Illustration · ${c} · d'après ${src}`,
  stats: (s, a, src) => `${s} événements · ${a} articles · ${src} sources`,
  language: "Langue",
  summaryMode: "Type de résumé",
  modes: { fast: "Rapide", ai: "IA" },
  methods: { fast: "TextRank · extractif", ai: "mT5 · pré-entraîné" },
  modeHelp: {
    fast: "Extractif (TextRank) : les phrases clés des articles, telles quelles.",
    ai: "Abstractif (mT5) : un résumé réécrit par un modèle pré-entraîné.",
  },
  missingInMode: (n, m, l) =>
    `${n} événement${n > 1 ? "s" : ""} sans résumé ${m} en ${l} : le plus proche est affiché.`,
  themeToLight: "Passer au thème clair",
  themeToDark: "Passer au thème sombre",
  categoriesLabel: "Catégories",
  allCategories: "À la une",
  categories: {
    politique: "Politique",
    economie: "Économie",
    societe: "Société",
    sport: "Sport",
    culture: "Culture",
    tech: "Tech",
    monde: "Monde",
    autre: "Autre",
  },
  view: "Affichage",
  viewFeed: "Fil",
  viewCompare: "Comparer Rapide / IA",
  articleCount: (n) => `${n} article${n > 1 ? "s" : ""}`,
  sourcesLabel: "Sources",
  readOn: (s) => `Lire sur ${s}`,
  newTab: "nouvel onglet",
  moreSources: (n) => `+${n}`,
  summaryPending: "Résumé en préparation. L'article est disponible à la source.",
  railTitle: "Également",
  keyPoints: "Ce qu'il faut retenir",
  fallbackShort: "repli",
  fallbackMode: (m) => `Le résumé demandé n'existe pas encore : résumé ${m} affiché.`,
  fallbackLanguage: (l) => `Pas encore de résumé dans votre langue : version ${l} affichée.`,
  fallbackBoth: (m, l) => `Résumé demandé indisponible : résumé ${m} en ${l} affiché.`,
  notAvailable: "Pas encore disponible pour cet événement.",
  words: (n) => `${n} mots`,
  compareLede: "Le même événement résumé par les deux méthodes : sélection de phrases contre réécriture.",
  digestButton: "Digest 2 min",
  digestTitle: "Le briefing du matin",
  digestMeta: (d, m) => `${d} · environ ${m} min de lecture`,
  digestEmpty: "Pas encore d'événements aujourd'hui.",
  copy: "Copier",
  copied: "Copié",
  copyFailed: "Copie impossible",
  close: "Fermer",
  loading: "Chargement des actualités…",
  emptyTitle: "Rien pour l'instant",
  emptyText: "Le pipeline du matin n'a encore rien publié.",
  emptyCategoryText: (c) => `Aucun événement dans « ${c} » aujourd'hui.`,
  showAll: "Voir tout",
  errorTitle: "Actualités indisponibles",
  errorText: "L'API ne répond pas. Vérifiez qu'elle tourne puis réessayez.",
  retry: "Réessayer",
  demoLabel: "Mode démo",
  demoText: "API indisponible, données d'exemple",
  demoForced: "Données d'exemple",
  dismiss: "Masquer",
  footer: "Résumés générés automatiquement. Lisez l'article complet sur le site d'origine.",
  licence: "Modèles mT5 XL-Sum / CrossSum · CC BY-NC-SA 4.0 · usage non commercial",
  relative: (d) => relativeTime("fr", d),
};

const ar: UiStrings = {
  locale: "ar-MA",
  languageName: "العربية",
  appName: "News Hub",
  skipToContent: "الانتقال إلى الأخبار",
  tagline: "الأخبار المغربية ملخّصة في دقيقتين",
  clocksLabel: "الوقت في العالم",
  homeTime: "توقيت الرباط",
  briefsTitle: "باختصار",
  visualLabel: "صورة مولّدة",
  visualCaption: (c, src) => `رسم توضيحي · ${c} · عن ${src}`,
  stats: (s, a, src) => `${s} أحداث · ${a} مقالات · ${src} مصادر`,
  language: "اللغة",
  summaryMode: "نوع الملخص",
  modes: { fast: "سريع", ai: "ذكاء اصطناعي" },
  methods: { fast: "TextRank · استخلاصي", ai: "mT5 · مدرَّب مسبقًا" },
  modeHelp: {
    fast: "استخلاصي (TextRank): أهم جمل المقالات كما هي.",
    ai: "توليدي (mT5): ملخص يعيد صياغته نموذج مدرَّب مسبقًا.",
  },
  missingInMode: (n, m, l) => `${n} من الأحداث دون ملخص «${m}» بـ${l}: يُعرض أقرب ملخص.`,
  themeToLight: "الوضع الفاتح",
  themeToDark: "الوضع الداكن",
  categoriesLabel: "الأقسام",
  allCategories: "الواجهة",
  categories: {
    politique: "سياسة",
    economie: "اقتصاد",
    societe: "مجتمع",
    sport: "رياضة",
    culture: "ثقافة",
    tech: "تكنولوجيا",
    monde: "العالم",
    autre: "أخرى",
  },
  view: "العرض",
  viewFeed: "الأخبار",
  viewCompare: "مقارنة سريع / ذكاء اصطناعي",
  articleCount: (n) => (n === 1 ? "مقال واحد" : n === 2 ? "مقالان" : `${n} مقالات`),
  sourcesLabel: "المصادر",
  readOn: (s) => `اقرأ على ${s}`,
  newTab: "علامة تبويب جديدة",
  moreSources: (n) => `+${n}`,
  summaryPending: "الملخص قيد الإعداد. المقال متاح في مصدره.",
  railTitle: "أيضًا",
  keyPoints: "ما يجب معرفته",
  fallbackShort: "بديل",
  fallbackMode: (m) => `الملخص المطلوب غير متوفر بعد: يُعرض ملخص «${m}».`,
  fallbackLanguage: (l) => `لا يوجد ملخص بلغتك بعد: تُعرض النسخة ${l}.`,
  fallbackBoth: (m, l) => `الملخص المطلوب غير متوفر: يُعرض ملخص «${m}» بـ${l}.`,
  notAvailable: "غير متوفر بعد لهذا الحدث.",
  words: (n) => `${n} كلمة`,
  compareLede: "الحدث نفسه ملخّصًا بالطريقتين: انتقاء الجمل مقابل إعادة الصياغة.",
  digestButton: "في دقيقتين",
  digestTitle: "موجز الصباح",
  digestMeta: (d, m) => `${d} · حوالي ${m} د للقراءة`,
  digestEmpty: "لا توجد أحداث اليوم بعد.",
  copy: "نسخ",
  copied: "تم النسخ",
  copyFailed: "تعذّر النسخ",
  close: "إغلاق",
  loading: "جار تحميل الأخبار…",
  emptyTitle: "لا شيء حاليًا",
  emptyText: "لم ينشر مسار المعالجة الصباحي أي شيء بعد.",
  emptyCategoryText: (c) => `لا أحداث في قسم «${c}» اليوم.`,
  showAll: "عرض الكل",
  errorTitle: "الأخبار غير متوفرة",
  errorText: "الخادم لا يستجيب. تحقق من تشغيله ثم أعد المحاولة.",
  retry: "إعادة المحاولة",
  demoLabel: "وضع العرض",
  demoText: "الخادم غير متاح، بيانات تجريبية",
  demoForced: "بيانات تجريبية",
  dismiss: "إخفاء",
  footer: "ملخصات مولدة آليًا. اقرأ المقال كاملًا على موقعه الأصلي.",
  licence: "نماذج mT5 XL-Sum / CrossSum · CC BY-NC-SA 4.0 · للاستخدام غير التجاري",
  relative: (d) => relativeTime("ar", d),
};

const en: UiStrings = {
  locale: "en-GB",
  languageName: "English",
  appName: "News Hub",
  skipToContent: "Skip to the news",
  tagline: "Moroccan news, summarised in two minutes",
  clocksLabel: "World time",
  homeTime: "Rabat time",
  briefsTitle: "In brief",
  visualLabel: "Generated visual",
  visualCaption: (c, src) => `Illustration · ${c} · from ${src}`,
  stats: (s, a, src) => `${s} stories · ${a} articles · ${src} sources`,
  language: "Language",
  summaryMode: "Summary type",
  modes: { fast: "Fast", ai: "AI" },
  methods: { fast: "TextRank · extractive", ai: "mT5 · pre-trained" },
  modeHelp: {
    fast: "Extractive (TextRank): the key sentences of the articles, as written.",
    ai: "Abstractive (mT5): a summary rewritten by a pre-trained model.",
  },
  missingInMode: (n, m, l) =>
    `${n} stor${n > 1 ? "ies have" : "y has"} no ${m} summary in ${l}: the closest one is shown.`,
  themeToLight: "Switch to light theme",
  themeToDark: "Switch to dark theme",
  categoriesLabel: "Categories",
  allCategories: "Top stories",
  categories: {
    politique: "Politics",
    economie: "Economy",
    societe: "Society",
    sport: "Sport",
    culture: "Culture",
    tech: "Tech",
    monde: "World",
    autre: "Other",
  },
  view: "View",
  viewFeed: "Feed",
  viewCompare: "Compare Fast / AI",
  articleCount: (n) => `${n} article${n > 1 ? "s" : ""}`,
  sourcesLabel: "Sources",
  readOn: (s) => `Read on ${s}`,
  newTab: "new tab",
  moreSources: (n) => `+${n}`,
  summaryPending: "Summary in progress. The article is available at the source.",
  railTitle: "Also today",
  keyPoints: "What to know",
  fallbackShort: "fallback",
  fallbackMode: (m) => `The requested summary doesn't exist yet: ${m} summary shown.`,
  fallbackLanguage: (l) => `No summary in your language yet: ${l} version shown.`,
  fallbackBoth: (m, l) => `Requested summary unavailable: ${m} summary in ${l} shown.`,
  notAvailable: "Not available yet for this story.",
  words: (n) => `${n} words`,
  compareLede: "The same story summarised both ways: sentence selection versus rewriting.",
  digestButton: "2-min digest",
  digestTitle: "The morning briefing",
  digestMeta: (d, m) => `${d} · about ${m} min read`,
  digestEmpty: "No stories today yet.",
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Copy failed",
  close: "Close",
  loading: "Loading the news…",
  emptyTitle: "Nothing yet",
  emptyText: "The morning pipeline hasn't published anything yet.",
  emptyCategoryText: (c) => `No stories in “${c}” today.`,
  showAll: "Show all",
  errorTitle: "News unavailable",
  errorText: "The API isn't responding. Check that it's running, then try again.",
  retry: "Retry",
  demoLabel: "Demo mode",
  demoText: "API unavailable, sample data",
  demoForced: "Sample data",
  dismiss: "Dismiss",
  footer: "Summaries generated automatically. Read the full article on the original site.",
  licence: "mT5 XL-Sum / CrossSum models · CC BY-NC-SA 4.0 · non-commercial use",
  relative: (d) => relativeTime("en", d),
};

export const STRINGS: Record<Language, UiStrings> = { fr, ar, en };

/** Nom d'une langue, écrit dans la langue de l'interface. */
export const LANGUAGE_NAMES: Record<Language, Record<Language, string>> = {
  fr: { fr: "français", ar: "arabe", en: "anglais" },
  ar: { fr: "الفرنسية", ar: "العربية", en: "الإنجليزية" },
  en: { fr: "French", ar: "Arabic", en: "English" },
};
