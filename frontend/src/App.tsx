import { useEffect, useMemo } from "react";
import { CategoryBar } from "./components/CategoryBar";
import { CompareSkeleton, CompareView } from "./components/CompareView";
import { DemoToast } from "./components/DemoToast";
import { DigestModal } from "./components/DigestModal";
import { EmptyState } from "./components/EmptyState";
import { FrontPage, FrontPageSkeleton } from "./components/front/FrontPage";
import { LanguageSelect } from "./components/LanguageSelect";
import { Masthead } from "./components/masthead/Masthead";
import { SectionNav } from "./components/masthead/SectionNav";
import { ModeSwitch } from "./components/ModeSwitch";
import { SiteFooter } from "./components/SiteFooter";
import { ThemeToggle } from "./components/ThemeToggle";
import { Button, Icon, Tabs, TabsContent, TabsList, TabsTrigger, TooltipProvider } from "./design-system/primitives";
import { useStories, type StoriesState } from "./hooks/useStories";
import { useFilteredStories, useStoryFilters, type View } from "./hooks/useStoryFilters";
import { useInView } from "./hooks/useInView";
import { useTheme } from "./hooks/useTheme";
import { LocaleProvider, useLocale } from "./i18n/LocaleContext";
import { countMissing, dirOf } from "./lib/stories";
import { DATA_MODE } from "./services/storiesApi";
import type { Mode } from "./types/story";

export default function App() {
  const filters = useStoryFilters();

  // La langue choisie oriente l'interface ; chaque titre et résumé garde
  // en plus sa propre langue (lang/dir) selon le texte affiché.
  useEffect(() => {
    document.documentElement.lang = filters.lang;
    document.documentElement.dir = dirOf(filters.lang);
  }, [filters.lang]);

  return (
    <LocaleProvider lang={filters.lang}>
      <TooltipProvider>
        <Page {...filters} />
      </TooltipProvider>
    </LocaleProvider>
  );
}

type PageProps = ReturnType<typeof useStoryFilters>;

function Page({ lang, mode, category, view, setLang, setMode, setCategory, setView }: PageProps) {
  const { t } = useLocale();
  const { theme, toggle } = useTheme();
  const data = useStories();
  const { visible, counts } = useFilteredStories(data.stories, category);

  const masthead = useInView<HTMLElement>();
  const stats = useMemo(() => {
    if (data.stories.length === 0) return undefined;
    const articles = data.stories.reduce((n, s) => n + Math.max(s.links.length, 1), 0);
    const sources = new Set(data.stories.flatMap((s) => s.sources)).size;
    return t.stats(data.stories.length, articles, sources);
  }, [data.stories, t]);

  const missing = useMemo<Record<Mode, number>>(
    () => ({ fast: countMissing(visible, "fast", lang), ai: countMissing(visible, "ai", lang) }),
    [visible, lang],
  );

  const actions = (
    <>
      {view === "feed" && <ModeSwitch mode={mode} onChange={setMode} missing={missing} />}
      <DigestModal stories={data.stories} mode={mode} />
    </>
  );

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
      >
        {t.skipToContent}
      </a>

      <Masthead
        ref={masthead.ref}
        stats={stats}
        utilities={
          <>
            <LanguageSelect value={lang} onChange={setLang} />
            <ThemeToggle theme={theme} onToggle={toggle} />
          </>
        }
        actions={actions}
      />

      <Tabs value={view} onValueChange={(v) => setView(v as View)} className="flex-1">
        <SectionNav
          compact={!masthead.inView}
          actions={actions}
          categories={<CategoryBar value={category} onChange={setCategory} counts={counts} total={data.stories.length} />}
          views={
            <TabsList label={t.view}>
              <TabsTrigger value="feed">
                <Icon.Rows width={14} height={14} />
                <span className="hidden md:inline">{t.viewFeed}</span>
              </TabsTrigger>
              <TabsTrigger value="compare">
                <Icon.Columns width={14} height={14} />
                <span className="hidden md:inline">{t.viewCompare}</span>
              </TabsTrigger>
            </TabsList>
          }
        />

        <main id="contenu" className="mx-auto w-full max-w-page px-6 pt-7 lg:px-10">
          <TabsContent value="feed" className="focus-visible:ring-0">
            <Content view="feed" data={data} visible={visible} lang={lang} mode={mode} category={category} onClearCategory={() => setCategory(null)} />
          </TabsContent>
          <TabsContent value="compare" className="focus-visible:ring-0">
            <Content view="compare" data={data} visible={visible} lang={lang} mode={mode} category={category} onClearCategory={() => setCategory(null)} />
          </TabsContent>
        </main>
      </Tabs>

      <SiteFooter />

      {data.status === "success" && data.source === "mock" && (
        <DemoToast forced={DATA_MODE === "mock"} detail={data.error?.message} onRetry={data.reload} />
      )}
    </div>
  );
}

interface ContentProps extends Pick<PageProps, "lang" | "mode" | "category"> {
  view: View;
  data: StoriesState;
  visible: StoriesState["stories"];
  onClearCategory: () => void;
}

function Content({ view, data, visible, lang, mode, category, onClearCategory }: ContentProps) {
  const { t } = useLocale();

  if (data.status === "loading") {
    return <div aria-busy="true" aria-label={t.loading}>{view === "feed" ? <FrontPageSkeleton /> : <CompareSkeleton />}</div>;
  }

  if (data.status === "error") {
    return (
      <EmptyState
        title={t.errorTitle}
        text={t.errorText}
        action={
          <Button onClick={data.reload}>
            <Icon.Refresh width={14} height={14} />
            {t.retry}
          </Button>
        }
      />
    );
  }

  if (visible.length === 0) {
    return category ? (
      <EmptyState
        title={t.emptyTitle}
        text={t.emptyCategoryText(t.categories[category])}
        action={<Button onClick={onClearCategory}>{t.showAll}</Button>}
      />
    ) : (
      <EmptyState title={t.emptyTitle} text={t.emptyText} />
    );
  }

  return view === "feed" ? <FrontPage stories={visible} mode={mode} lang={lang} /> : <CompareView stories={visible} lang={lang} />;
}
