import { Skeleton } from "../design-system/primitives";
import { useLocale } from "../i18n/LocaleContext";
import { resolveSummary, wordCount } from "../lib/stories";
import { MODES, type Language, type Mode, type Story } from "../types/story";
import { Kicker, ModeDot, SourceLinks, StoryTitle, SummaryText } from "./story/StoryParts";

/** Numéro │ événement │ TextRank │ mT5, colonnes de résumé séparées par des filets verticaux. */
const ROW =
  "grid gap-y-5 lg:grid-cols-[3rem_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)] lg:[&>*:nth-child(2)]:pe-8 lg:[&>*:nth-child(3)]:pe-8 lg:[&>*:nth-child(n+3)]:border-s lg:[&>*:nth-child(n+3)]:border-line lg:[&>*:nth-child(n+3)]:ps-8";

function MethodHeading({ mode }: { mode: Mode }) {
  const { t } = useLocale();
  return (
    <p className="flex items-baseline gap-2">
      <ModeDot mode={mode} className="-translate-y-px" />
      <span className={mode === "ai" ? "kicker text-ai" : "kicker text-fg"}>{t.modes[mode]}</span>
      <span className="meta">{t.methods[mode]}</span>
    </p>
  );
}

/** Une colonne : le résumé d'une méthode, sans changer de méthode (lockMode). */
function MethodColumn({ story, mode, language }: { story: Story; mode: Mode; language: Language }) {
  const { t } = useLocale();
  const resolved = resolveSummary(story, mode, language, { lockMode: true });
  return (
    <div className="min-w-0">
      <div className="mb-2.5 lg:hidden">
        <MethodHeading mode={mode} />
      </div>
      {resolved ? (
        <>
          <SummaryText resolved={resolved} className="text-[15px] leading-[1.68]" />
          <p className="meta mt-3 flex flex-wrap gap-x-2">
            <span>{t.words(wordCount(resolved.text))}</span>
            <span aria-hidden className="text-fg-faint">
              ·
            </span>
            <span>{resolved.language.toUpperCase()}</span>
            {resolved.fallback !== "none" && (
              <>
                <span aria-hidden className="text-fg-faint">
                  ·
                </span>
                <span>{t.fallbackShort}</span>
              </>
            )}
          </p>
        </>
      ) : (
        <p className="text-[14px] text-fg-subtle">{t.notAvailable}</p>
      )}
    </div>
  );
}

/** Vue « Comparer » : briefing numéroté, TextRank et mT5 côte à côte. */
export function CompareView({ stories, lang }: { stories: Story[]; lang: Language }) {
  const { t } = useLocale();
  // Les événements sans aucun résumé n'ont rien à comparer : à la fin.
  const hasAny = (s: Story) => MODES.some((m) => Object.keys(s.summaries[m] ?? {}).length > 0);
  const ordered = [...stories.filter(hasAny), ...stories.filter((s) => !hasAny(s))];

  return (
    <div className="border-t-2 border-line-strong">
      <div
        className={`${ROW} sticky top-categorybar z-10 hidden border-b border-line bg-canvas py-3 lg:grid`}
      >
        <span aria-hidden />
        <p className="meta">{t.compareLede}</p>
        {MODES.map((m) => (
          <MethodHeading key={m} mode={m} />
        ))}
      </div>
      <p className="meta py-4 lg:hidden">{t.compareLede}</p>
      <ol>
        {ordered.map((s, i) => (
          <li key={s.id} className={`${ROW} border-b border-line py-8`}>
            <span aria-hidden className="font-serif text-[2rem] font-medium leading-none tabular-nums text-accent">
              {i + 1}
            </span>
            <div className="min-w-0">
              <Kicker story={s} />
              <StoryTitle story={s} className="mt-2 text-[1.35rem] leading-[1.18]" />
              <div className="mt-3">
                <SourceLinks links={s.links} max={3} />
              </div>
            </div>
            {MODES.map((m) => (
              <MethodColumn key={m} story={s} mode={m} language={lang} />
            ))}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function CompareSkeleton() {
  return (
    <div className="border-t-2 border-line-strong">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className={`${ROW} border-b border-line py-8`}>
          <Skeleton className="h-8 w-5" />
          <div className="space-y-2.5">
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-6 w-5/6" />
          </div>
          {[0, 1].map((j) => (
            <div key={j} className="space-y-2">
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-3.5 w-2/3" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
