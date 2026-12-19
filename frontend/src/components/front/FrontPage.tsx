import { useMemo } from "react";
import { Skeleton, cx } from "../../design-system/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { dirOf, layoutFrontPage, leadBlocks, localTitle, resolveSummary, safeExternalUrl, splitSentences } from "../../lib/stories";
import { sourceName, uniqueSources } from "../../lib/sources";
import type { Language, Mode, Story } from "../../types/story";
import { StoryVisual } from "../story/StoryVisual";
import { Kicker, SourceLinks, SourceList, StoryTitle, SummaryPending, SummaryTag, SummaryText } from "../story/StoryParts";

interface FrontPageProps {
  stories: Story[];
  mode: Mode;
  lang: Language;
}

/** Filet vertical pointillé entre colonnes (desktop) ; filet plein entre blocs empilés (mobile). */
const COLUMN_RULE = "border-line max-lg:border-t max-lg:pt-8 lg:border-s lg:border-dotted lg:border-fg-faint/60";

/**
 * Une du jour, du plus important au moins important :
 *
 *   En bref     │        LA UNE (centrée)        │  2e événement
 *   brèves      │   titre · chapeau · visuel     │  visuel
 *   en texte    │   points clés · sources        │  ┌encadré┐┌encadré┐
 *   ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄
 *   titre │ titre │ titre │ titre        rangées de 4, visuel en bas
 */
export function FrontPage({ stories, mode, lang }: FrontPageProps) {
  const layout = useMemo(() => layoutFrontPage(stories, mode, lang), [stories, mode, lang]);
  const { lead, second, boxes, briefs, grid } = layout;
  const hasBriefs = briefs.length > 0;
  const hasRight = second !== null;

  return (
    <div>
      {lead && (
        <section
          className={cx(
            "grid gap-y-8 pb-10 lg:gap-x-0",
            hasBriefs && hasRight && "lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]",
            hasBriefs !== hasRight && "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]",
          )}
        >
          {hasBriefs && <Briefs stories={briefs} mode={mode} lang={lang} className="border-line max-lg:border-t max-lg:pt-8 lg:order-1 lg:pe-8" />}
          <LeadColumn
            story={lead}
            mode={mode}
            lang={lang}
            className={cx("max-lg:order-first lg:order-2", hasBriefs ? "lg:border-s lg:border-dotted lg:border-fg-faint/60 lg:px-8" : "lg:pe-8")}
          />
          {second && (
            <RightColumn story={second} boxes={boxes} mode={mode} lang={lang} className={cx("lg:order-3 lg:ps-8", COLUMN_RULE)} />
          )}
        </section>
      )}

      {grid.length > 0 && (
        <section className="grid overflow-hidden border-t border-dotted border-fg-faint/70 sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-4">
          {grid.map((s) => (
            <GridStory key={s.id} story={s} mode={mode} lang={lang} />
          ))}
        </section>
      )}
    </div>
  );
}

/* ── La une ───────────────────────────────────────────────────────────── */

function LeadColumn({ story, mode, lang, className }: { story: Story; mode: Mode; lang: Language; className?: string }) {
  const { t } = useLocale();
  const { standfirst, points } = leadBlocks(story, mode, lang);
  return (
    <article className={cx("min-w-0", className)}>
      <div className="text-center">
        <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-ai">{t.categories[story.category]}</p>
        <StoryTitle
          story={story}
          as="h2"
          className="headline-xl mx-auto mt-3 max-w-[22ch] text-[2.3rem] font-semibold leading-[1.06] xl:text-[3.1rem]"
        />
        {standfirst ? (
          <SummaryText
            resolved={standfirst}
            variant="standfirst"
            className="mx-auto mt-4 max-w-[56ch] text-[1.2rem] leading-[1.45] text-fg-muted xl:text-[1.35rem]"
          />
        ) : (
          <SummaryPending className="mt-4" />
        )}
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          {standfirst && <SummaryTag resolved={standfirst} />}
          <Kicker story={story} showCategory={false} />
        </p>
      </div>

      <StoryVisual story={story} ratio="wide" className="mx-auto mt-6 max-w-[46rem]" />

      <div className="mx-auto mt-7 grid max-w-[46rem] gap-x-8 gap-y-6 border-t border-line pt-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        {points && (
          <section aria-label={t.keyPoints}>
            <h3 className="kicker mb-3 text-fg">{t.keyPoints}</h3>
            <ul lang={points.language} dir={dirOf(points.language)} className="space-y-2">
              {points.items.map((p, i) => (
                <li key={i} className="summary flex gap-3 text-[14.5px] leading-[1.6]">
                  <span aria-hidden className="mt-[0.65em] h-px w-3 shrink-0 bg-fg" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        <section aria-label={t.sourcesLabel} className={points ? undefined : "md:col-span-2"}>
          <h3 className="kicker mb-3 text-fg">{t.sourcesLabel}</h3>
          <SourceList links={story.links} />
        </section>
      </div>
    </article>
  );
}

/* ── Colonne de droite : 2e événement + deux encadrés ─────────────────── */

function RightColumn({
  story,
  boxes,
  mode,
  lang,
  className,
}: {
  story: Story;
  boxes: Story[];
  mode: Mode;
  lang: Language;
  className?: string;
}) {
  const resolved = resolveSummary(story, mode, lang);
  return (
    <div className={cx("min-w-0", className)}>
      <article>
        <Kicker story={story} />
        <StoryTitle story={story} as="h2" className="mt-2 text-[1.75rem] font-semibold leading-[1.1]" />
        {resolved ? (
          <SummaryText resolved={resolved} variant="standfirst" className="mt-3 line-clamp-4 text-[1.05rem] leading-[1.45] text-fg-muted" />
        ) : (
          <SummaryPending className="mt-3" />
        )}
        <div className="mt-2 flex flex-wrap items-baseline gap-x-3">
          {resolved && <SummaryTag resolved={resolved} />}
          <SourceLinks links={story.links} max={2} />
        </div>
        <StoryVisual story={story} ratio="landscape" className="mt-5" />
      </article>

      {boxes.length > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-2 border-t border-line pt-6">
          {boxes.map((s) => (
            <BoxStory key={s.id} story={s} />
          ))}
        </div>
      )}
    </div>
  );
}

/** Encadré teinté : titre seul + sources (pastille monogramme à la place d'un portrait). */
function BoxStory({ story }: { story: Story }) {
  const sources = uniqueSources(story.sources).map(sourceName);
  const first = sources[0] ?? "";
  const href = story.links.map((l) => safeExternalUrl(l.url)).find(Boolean);
  const title = (
    <StoryTitle story={story} as="h3" className="text-[1.15rem] font-semibold leading-[1.15] tracking-[-0.01em]" />
  );
  return (
    <article className="flex min-w-0 flex-col bg-sunken p-3">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer external" referrerPolicy="no-referrer" className="hover:underline">
          {title}
        </a>
      ) : (
        title
      )}
      <p className="mt-auto flex items-center gap-2 pt-4">
        <span
          aria-hidden
          className="flex size-8 shrink-0 items-center justify-center bg-fg font-serif text-[15px] font-semibold text-canvas"
        >
          {first.charAt(0)}
        </span>
        <span className="truncate text-[13px] leading-tight text-fg">
          {first}
          {sources.length > 1 && <span className="text-fg-subtle"> +{sources.length - 1}</span>}
        </span>
      </p>
    </article>
  );
}

/* ── Colonne « En bref » ───────────────────────────────────────────────── */

function Briefs({ stories, mode, lang, className }: { stories: Story[]; mode: Mode; lang: Language; className?: string }) {
  const { t } = useLocale();
  return (
    <aside aria-labelledby="en-bref" className={cx("min-w-0", className)}>
      <div className="flex items-start justify-between gap-4">
        <h2 id="en-bref" className="headline text-[1.9rem] font-semibold leading-[1.05]">
          {t.briefsTitle}
        </h2>
        <Ornament />
      </div>
      <div className="mt-4 space-y-4">
        {stories.map((s) => (
          <Brief key={s.id} story={s} mode={mode} lang={lang} />
        ))}
      </div>
    </aside>
  );
}

/** Une brève : titre souligné en lien, suivi de la première phrase du résumé. */
function Brief({ story, mode, lang }: { story: Story; mode: Mode; lang: Language }) {
  const resolved = resolveSummary(story, mode, lang);
  const { text: titleText, language: titleLang } = localTitle(story, lang);
  const sentence = resolved ? splitSentences(resolved.text)[0] : undefined;
  const href = story.links.map((l) => safeExternalUrl(l.url)).find(Boolean);
  const title = <strong className="font-semibold text-fg underline decoration-1 underline-offset-[3px]">{titleText}</strong>;

  // Le paragraphe suit la langue du titre ; la phrase, si elle est dans une
  // autre langue, est isolée (<bdi>) pour ne pas perturber l'ordre bidi.
  return (
    <p lang={titleLang} dir={dirOf(titleLang)} className="standfirst text-[1.05rem] leading-[1.45] text-fg-muted">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer external" referrerPolicy="no-referrer" className="hover:text-accent">
          {title}
        </a>
      ) : (
        title
      )}
      {sentence && resolved && (
        <>
          {" — "}
          {resolved.language === titleLang ? (
            sentence
          ) : (
            <bdi lang={resolved.language} dir={dirOf(resolved.language)}>
              {sentence}
            </bdi>
          )}
        </>
      )}
    </p>
  );
}

/** Fleuron décoratif de la colonne « En bref ». */
function Ornament() {
  return (
    <svg viewBox="0 0 40 40" className="size-11 shrink-0 text-fg" aria-hidden>
      <g fill="currentColor">
        <circle cx="20" cy="7" r="5.5" />
        <circle cx="20" cy="33" r="5.5" />
        <circle cx="7" cy="20" r="5.5" />
        <circle cx="33" cy="20" r="5.5" />
        <rect x="18.6" y="8" width="2.8" height="24" />
        <rect x="8" y="18.6" width="24" height="2.8" />
      </g>
    </svg>
  );
}

/* ── Rangées de 4 ──────────────────────────────────────────────────────── */

const GRID_CELL = cx(
  "relative grid min-w-0 grid-rows-subgrid gap-y-0 py-8 [grid-row:span_5]",
  // Filet horizontal continu sous chaque rangée (déborde dans la gouttière, rogné par la section).
  "after:absolute after:-inset-x-6 after:bottom-0 after:border-b after:border-line",
  // Filet vertical pointillé à mi-gouttière, sauf en début de rangée.
  "before:absolute before:inset-y-8 before:-start-6 before:border-s before:border-dotted before:border-fg-faint/60",
  "max-sm:before:hidden sm:max-lg:[&:nth-child(2n+1)]:before:hidden lg:[&:nth-child(4n+1)]:before:hidden",
);

function GridStory({ story, mode, lang }: { story: Story; mode: Mode; lang: Language }) {
  const resolved = resolveSummary(story, mode, lang);
  return (
    <article className={GRID_CELL}>
      <Kicker story={story} />
      <StoryTitle story={story} className="mt-2 text-[1.55rem] font-semibold leading-[1.12]" />
      {resolved ? (
        <SummaryText resolved={resolved} variant="standfirst" className="mt-3 line-clamp-4 text-[1.02rem] leading-[1.45] text-fg-muted" />
      ) : (
        <SummaryPending className="mt-3" />
      )}
      <div className="mt-3 flex flex-wrap content-start items-baseline gap-x-3 gap-y-1">
        {resolved && <SummaryTag resolved={resolved} />}
        <SourceLinks links={story.links} max={2} />
      </div>
      <StoryVisual story={story} ratio="landscape" caption={false} className="pt-5" />
    </article>
  );
}

/* ── Squelette ─────────────────────────────────────────────────────────── */

export function FrontPageSkeleton() {
  return (
    <div>
      <div className="grid gap-y-8 pb-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)]">
        <div className="space-y-3 lg:pe-8">
          <Skeleton className="h-8 w-32" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-4 w-full" />
          ))}
        </div>
        <div className={cx("flex flex-col items-center gap-3 lg:px-8", COLUMN_RULE)}>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-10 w-11/12" />
          <Skeleton className="h-10 w-3/5" />
          <Skeleton className="mt-2 h-4 w-4/5" />
          <Skeleton className="mt-4 aspect-[16/10] w-full" />
        </div>
        <div className={cx("space-y-3 lg:ps-8", COLUMN_RULE)}>
          <Skeleton className="h-7 w-full" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="mt-3 aspect-[4/3] w-full" />
        </div>
      </div>
      <div className="grid border-t border-line sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={GRID_CELL}>
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-2 h-12 w-11/12" />
            <Skeleton className="mt-4 h-3.5 w-full" />
            <Skeleton className="mt-3 h-3 w-28" />
            <Skeleton className="mt-5 aspect-[4/3] w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
