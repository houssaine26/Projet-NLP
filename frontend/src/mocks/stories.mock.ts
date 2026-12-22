/**
 * Données de démonstration (fictives) pour faire tourner l'interface sans backend.
 * Les événements sont stockés comme dans core.domain.Story (summaries[mode][langue]),
 * puis servis au format StoryOut par mockListStories / mockDigest, avec les
 * mêmes règles que backend/app/services/story_service.py :
 *   - un seul résumé par réponse, choisi par (langue, mode) ;
 *   - si le résumé IA manque, le résumé Rapide de la même langue le remplace ;
 *   - sinon summary = null.
 *
 * Cas couverts : résumés complets, IA manquante dans une langue, un seul
 * résumé en français, résumé surtout en arabe, aucun résumé.
 * Les liens pointent vers example.org : ce ne sont pas de vrais articles.
 */
import type { Category, Language, Mode, SourceLink, StoryOut, SummaryMatrix } from "../types/story";

interface MockStory {
  id: string;
  title: string;
  category: Category;
  hoursAgo: number;
  links: SourceLink[];
  summaries: SummaryMatrix;
}

const link = (source: string, language: Language, title: string, slug: string): SourceLink => ({
  source,
  language,
  title,
  url: `https://example.org/${source}/${slug}`,
});

export const MOCK_STORIES: MockStory[] = [
  {
    id: "demo-taux-directeur",
    title: "Bank Al-Maghrib maintient son taux directeur à 2,25 %",
    category: "economie",
    hoursAgo: 2,
    links: [
      link("le360", "fr", "Bank Al-Maghrib laisse son taux directeur inchangé", "bam-taux-inchange"),
      link("medias24", "fr", "Taux directeur : la banque centrale opte pour le statu quo", "bam-statu-quo"),
      link("hespress", "ar", "بنك المغرب يُبقي على سعر الفائدة الرئيسي دون تغيير", "bam-taux"),
      link("mwn", "en", "Morocco's central bank keeps key rate unchanged", "bam-key-rate"),
    ],
    summaries: {
      fast: {
        fr: "Le conseil de Bank Al-Maghrib a décidé mardi de maintenir son taux directeur à 2,25 %. La banque centrale estime que l'inflation reste maîtrisée. Elle prévoit une croissance d'environ 4 % l'an prochain.",
        ar: "قرر مجلس بنك المغرب يوم الثلاثاء الإبقاء على سعر الفائدة الرئيسي في 2,25 في المائة. ويرى البنك أن التضخم لا يزال تحت السيطرة. ويتوقع نموًا في حدود 4 في المائة السنة المقبلة.",
        en: "Bank Al-Maghrib's board decided on Tuesday to keep its key rate at 2.25%. The central bank says inflation remains under control. It expects growth of around 4% next year.",
      },
      ai: {
        fr: "Inflation maîtrisée et croissance attendue autour de 4 % : Bank Al-Maghrib ne touche pas à son taux directeur, qui reste à 2,25 %.",
        ar: "أبقى بنك المغرب سعر الفائدة الرئيسي عند 2,25 في المائة، مستندًا إلى تضخم متحكم فيه ونمو متوقع في حدود 4 في المائة.",
        en: "With inflation in check and growth expected near 4%, Bank Al-Maghrib held its key rate at 2.25%.",
      },
    },
  },
  {
    id: "demo-barrages",
    title: "Les pluies de décembre font remonter le niveau des barrages",
    category: "societe",
    hoursAgo: 5,
    links: [
      link("hespress", "ar", "الأمطار الأخيرة ترفع نسبة ملء السدود", "sdoud"),
      link("le360", "fr", "Barrages : le taux de remplissage repart à la hausse", "barrages-hausse"),
    ],
    summaries: {
      fast: {
        fr: "Les fortes pluies de la semaine ont fait remonter le taux de remplissage des barrages. Plusieurs bassins du nord dépassent désormais la moitié de leur capacité. Les autorités appellent toutefois à poursuivre les économies d'eau.",
        ar: "رفعت الأمطار الغزيرة خلال الأسبوع نسبة ملء السدود. وتجاوزت عدة أحواض في الشمال نصف طاقتها. غير أن السلطات تدعو إلى مواصلة ترشيد استهلاك الماء.",
        en: "Heavy rain this week has raised dam filling rates. Several northern basins are now more than half full. Authorities still urge people to keep saving water.",
      },
      ai: {
        fr: "Grâce aux pluies de la semaine, les barrages du nord repassent au-dessus de 50 % de remplissage, mais les autorités demandent de continuer à économiser l'eau.",
        en: "This week's rain pushed northern dams back above half capacity, though authorities say water saving must continue.",
      },
    },
  },
  {
    id: "demo-lions-atlas",
    title: "Match amical : les Lions de l'Atlas s'imposent 2-0",
    category: "sport",
    hoursAgo: 9,
    links: [
      link("hespress", "ar", "المنتخب الوطني يفوز وديًا بهدفين دون رد", "match-widi"),
      link("mwn", "en", "Atlas Lions win friendly 2-0", "atlas-lions-friendly"),
      link("le360", "fr", "Les Lions de l'Atlas maîtrisent leur match amical", "lions-amical"),
    ],
    summaries: {
      fast: {
        fr: "L'équipe nationale a remporté son match amical 2-0 samedi soir. Les deux buts ont été marqués en seconde période. Le sélectionneur a fait tourner son effectif avant les échéances officielles.",
        ar: "فاز المنتخب الوطني في مباراته الودية بهدفين دون رد مساء السبت. وجاء الهدفان في الشوط الثاني. وأشرك المدرب عددًا من اللاعبين الجدد قبل الاستحقاقات الرسمية.",
        en: "The national team won its friendly 2-0 on Saturday night. Both goals came in the second half. The coach rotated the squad ahead of official fixtures.",
      },
      ai: {
        fr: "Victoire 2-0 des Lions de l'Atlas en amical, avec deux buts après la pause et un effectif largement remanié.",
        ar: "فاز أسود الأطلس وديًا بهدفين نظيفين سُجلا في الشوط الثاني، مع تشكيلة شهدت تغييرات واسعة.",
        en: "The Atlas Lions won their friendly 2-0, scoring twice after the break with a heavily rotated squad.",
      },
    },
  },
  {
    id: "demo-covoiturage",
    title: "Une start-up casablancaise lance une application de covoiturage entre villes",
    category: "tech",
    hoursAgo: 11,
    links: [link("medias24", "fr", "Covoiturage : une jeune pousse vise les trajets interurbains", "covoiturage")],
    summaries: {
      fast: {
        fr: "Une jeune entreprise a présenté lundi une application de covoiturage entre les grandes villes. Elle revendique plusieurs milliers d'inscrits pendant sa phase de test. Le service ouvrira d'abord sur trois axes.",
      },
      ai: {
        fr: "Une start-up lance une application de covoiturage interurbain, déjà testée par plusieurs milliers d'utilisateurs, d'abord sur trois axes.",
      },
    },
  },
  {
    id: "demo-festival-film",
    title: "Marrakech International Film Festival closes with a record attendance",
    category: "culture",
    hoursAgo: 14,
    links: [
      link("hespress-en", "en", "Marrakech film festival ends with record crowds", "fifm-record"),
      link("le360", "fr", "Le Festival du film de Marrakech referme ses portes", "fifm-cloture"),
    ],
    summaries: {
      fast: {
        fr: "Le festival a refermé ses portes samedi après neuf jours de projections. Les organisateurs annoncent une fréquentation record. Plusieurs films marocains figuraient en compétition.",
        en: "The festival closed on Saturday after nine days of screenings. Organisers report record attendance. Several Moroccan films were in competition.",
        ar: "أسدل المهرجان الستار يوم السبت بعد تسعة أيام من العروض. وأعلن المنظمون عن نسبة حضور قياسية. وشاركت عدة أفلام مغربية في المسابقة.",
      },
      ai: {
        en: "After nine days of screenings and several Moroccan films in competition, the Marrakech festival closed with record attendance.",
      },
    },
  },
  {
    id: "demo-protection-sociale",
    title: "مجلس الحكومة يصادق على مشروع مرسوم يتعلق بالحماية الاجتماعية",
    category: "politique",
    hoursAgo: 20,
    links: [
      link("hespress", "ar", "مجلس الحكومة يصادق على مشروع مرسوم جديد", "majlis-hokouma"),
      link("le360", "fr", "Le Conseil de gouvernement adopte un projet de décret", "conseil-gouvernement"),
    ],
    summaries: {
      fast: {
        ar: "صادق مجلس الحكومة يوم الخميس على مشروع مرسوم يتعلق بتعميم الحماية الاجتماعية. ويهدف النص إلى توسيع التغطية الصحية لفئات جديدة. وسيدخل حيز التنفيذ بعد نشره في الجريدة الرسمية.",
        fr: "Le Conseil de gouvernement a adopté jeudi un projet de décret sur la généralisation de la protection sociale. Le texte vise à étendre la couverture médicale à de nouvelles catégories.",
      },
      ai: {
        ar: "اعتمدت الحكومة مشروع مرسوم يوسع التغطية الصحية لفئات جديدة في إطار تعميم الحماية الاجتماعية.",
      },
    },
  },
  {
    id: "demo-tourisme",
    title: "Tourism arrivals reach a new high in November",
    category: "economie",
    hoursAgo: 26,
    links: [
      link("mwn", "en", "Morocco welcomes record number of tourists in November", "tourism-record"),
      link("hespress-en", "en", "Tourist arrivals climb again", "tourist-arrivals"),
      link("le360", "fr", "Tourisme : un mois de novembre record", "tourisme-novembre"),
    ],
    summaries: {
      fast: {
        en: "Tourist arrivals rose by 15% in November compared with last year. Europe remains the main source market. Hotels in Marrakech and Agadir report high occupancy.",
        fr: "Les arrivées touristiques ont progressé de 15 % en novembre sur un an. L'Europe reste le premier marché émetteur. Les hôtels de Marrakech et d'Agadir affichent des taux d'occupation élevés.",
        ar: "ارتفع عدد السياح الوافدين بنسبة 15 في المائة في نونبر مقارنة بالسنة الماضية. وتبقى أوروبا السوق الأولى. وتسجل فنادق مراكش وأكادير نسب ملء مرتفعة.",
      },
      ai: {
        en: "Tourist arrivals jumped 15% year on year in November, led by European visitors, with Marrakech and Agadir hotels nearly full.",
        fr: "Les arrivées de touristes bondissent de 15 % en novembre, portées par l'Europe, avec des hôtels presque pleins à Marrakech et Agadir.",
        ar: "قفز عدد السياح بنسبة 15 في المائة في نونبر بفضل السوق الأوروبية، مع امتلاء شبه كامل لفنادق مراكش وأكادير.",
      },
    },
  },
  {
    id: "demo-ue-agriculture",
    title: "Rabat et Bruxelles relancent les discussions sur les échanges agricoles",
    category: "monde",
    hoursAgo: 30,
    links: [
      link("medias24", "fr", "Maroc-UE : reprise des discussions agricoles", "maroc-ue"),
      link("mwn", "en", "Morocco and EU resume agricultural trade talks", "eu-trade-talks"),
    ],
    summaries: {
      fast: {
        fr: "Des délégations marocaine et européenne se sont réunies à Bruxelles. Les discussions portent sur les quotas d'exportation de fruits et légumes. Une nouvelle réunion est prévue au printemps.",
        en: "Moroccan and European delegations met in Brussels. Talks focus on fruit and vegetable export quotas. Another meeting is planned for the spring.",
        ar: "اجتمع وفدان مغربي وأوروبي في بروكسل. وتتناول المباحثات حصص تصدير الفواكه والخضر. ومن المقرر عقد اجتماع جديد في الربيع.",
      },
      ai: {
        fr: "Maroc et UE ont repris à Bruxelles leurs discussions sur les quotas agricoles, avec un nouveau rendez-vous au printemps.",
        en: "Morocco and the EU resumed talks on farm export quotas in Brussels and will meet again in the spring.",
      },
    },
  },
  {
    id: "demo-vague-froid",
    title: "موجة برد مرتقبة بمرتفعات الأطلس",
    category: "autre",
    hoursAgo: 1,
    links: [link("hespress", "ar", "موجة برد مرتقبة بمرتفعات الأطلس", "mawjat-bard")],
    summaries: {},
  },
  // Brèves : un seul article, résumés courts (alimentent la colonne « En bref »).
  {
    id: "demo-tgv-marrakech",
    title: "Ligne à grande vitesse : les travaux vers Marrakech franchissent un cap",
    category: "economie",
    hoursAgo: 33,
    links: [link("medias24", "fr", "LGV Kénitra-Marrakech : 40 % des travaux réalisés", "lgv-marrakech")],
    summaries: {
      fast: {
        fr: "Près de 40 % des travaux de la ligne à grande vitesse entre Kénitra et Marrakech sont achevés. La mise en service reste prévue avant 2030.",
        ar: "أُنجز نحو 40 في المائة من أشغال خط القطار فائق السرعة بين القنيطرة ومراكش. ولا يزال التشغيل مرتقبًا قبل 2030.",
        en: "Around 40% of the high-speed line works between Kenitra and Marrakech are complete. Service is still due before 2030.",
      },
      ai: {
        fr: "Le chantier de la LGV Kénitra-Marrakech atteint 40 %, avec une mise en service toujours visée avant 2030.",
      },
    },
  },
  {
    id: "demo-startup-ia",
    title: "Une start-up de Rabat lève 8 millions de dollars pour l'IA en darija",
    category: "tech",
    hoursAgo: 36,
    links: [link("le360", "fr", "IA en darija : une levée de fonds record pour une jeune pousse", "ia-darija")],
    summaries: {
      fast: {
        fr: "Une jeune entreprise de Rabat a levé 8 millions de dollars pour développer des modèles de langue en darija. Les fonds serviront à recruter et à collecter des données.",
        en: "A Rabat start-up raised $8 million to build darija language models. The money will fund hiring and data collection.",
      },
    },
  },
  {
    id: "demo-patrimoine-fes",
    title: "مدينة فاس العتيقة: انطلاق ترميم ثلاث مدارس تاريخية",
    category: "culture",
    hoursAgo: 40,
    links: [link("hespress", "ar", "انطلاق أشغال ترميم مدارس تاريخية بفاس", "fes-madaris")],
    summaries: {
      fast: {
        ar: "انطلقت أشغال ترميم ثلاث مدارس تاريخية في المدينة العتيقة لفاس. ويُرتقب أن تستمر الأشغال سنتين.",
        fr: "La restauration de trois médersas de la médina de Fès a commencé. Les travaux doivent durer deux ans.",
      },
    },
  },
  {
    id: "demo-wydad-raja",
    title: "Botola : le derby de Casablanca reporté d'une semaine",
    category: "sport",
    hoursAgo: 44,
    links: [link("mwn", "en", "Casablanca derby postponed by a week", "derby-postponed")],
    summaries: {
      fast: {
        fr: "Le derby de Casablanca est reporté d'une semaine en raison du calendrier continental. La ligue a annoncé la nouvelle date jeudi.",
        en: "The Casablanca derby has been pushed back a week because of the continental calendar. The league announced the new date on Thursday.",
      },
    },
  },
];

// ---------- Faux backend ----------

/** Comme StoryService._title : le titre d'un article dans la langue demandée, sinon celui de l'événement. */
function titleFor(s: MockStory, lang: Language): { title: string; title_language: Language } {
  const own = s.links.find((l) => l.language === lang);
  if (own) return { title: own.title, title_language: lang };
  const match = s.links.find((l) => l.title === s.title);
  return { title: s.title, title_language: match?.language ?? s.links[0]?.language ?? lang };
}

function toStoryOut(s: MockStory, lang: Language, mode: Mode, now: number): StoryOut {
  let summary = s.summaries[mode]?.[lang] ?? null;
  let realMode = mode;
  if (summary === null && mode === "ai") {
    summary = s.summaries.fast?.[lang] ?? null;
    if (summary !== null) realMode = "fast"; // mode RÉEL, comme l'API 1.0
  }
  const sources = s.links.map((l) => l.source);
  return {
    id: s.id,
    ...titleFor(s, lang),
    category: s.category,
    created_at: new Date(now - s.hoursAgo * 3_600_000).toISOString(),
    sources,
    languages: [...new Set(s.links.map((l) => l.language))],
    language: lang,
    mode: realMode,
    summary,
    links: s.links,
  };
}

const byRecency = (a: MockStory, b: MockStory) => a.hoursAgo - b.hoursAgo;

/** Équivalent de GET /api/stories. */
export function mockListStories(
  lang: Language,
  mode: Mode,
  { category, limit = 50 }: { category?: Category; limit?: number } = {},
): StoryOut[] {
  const now = Date.now();
  return [...MOCK_STORIES]
    .sort(byRecency)
    .filter((s) => !category || s.category === category)
    .slice(0, limit)
    .map((s) => toStoryOut(s, lang, mode, now));
}

/** Équivalent de GET /api/digest/today : les plus couverts (sources distinctes, puis articles). */
export function mockDigest(lang: Language, mode: Mode, size = 10): StoryOut[] {
  const now = Date.now();
  const score = (s: MockStory) => [new Set(s.links.map((l) => l.source)).size, s.links.length] as const;
  return [...MOCK_STORIES]
    .sort((a, b) => {
      const [sa, la] = score(a);
      const [sb, lb] = score(b);
      return sb - sa || lb - la;
    })
    .slice(0, size)
    .map((s) => toStoryOut(s, lang, mode, now));
}
