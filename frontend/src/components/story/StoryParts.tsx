/** Éléments partagés par les cartes, la une, la vue Comparer et le digest. */
import { Fragment } from "react";
import { Tooltip, cx } from "../../design-system/primitives";
import { LANGUAGE_NAMES } from "../../i18n/strings";
import { useLocale } from "../../i18n/LocaleContext";
import { dirOf, localTitle, safeExternalUrl } from "../../lib/stories";
import { sourceName } from "../../lib/sources";
import type { Mode, ResolvedSummary, SourceLink, Story } from "../../types/story";

/** Surtitre : CATÉGORIE · ancienneté · nombre d'articles. */
export function Kicker({
  story,
  className,
  showCategory = true,
}: {
  story: Story;
  className?: string;
  showCategory?: boolean;
}) {
  const { t } = useLocale();
  const created = new Date(story.createdAt);
  const count = Math.max(story.links.length, 1);
  return (
    <p className={cx("meta flex flex-wrap items-baseline gap-x-2", className)}>
      {showCategory && <span className="kicker text-accent">{t.categories[story.category]}</span>}
      {!Number.isNaN(created.getTime()) && (
        <>
          {showCategory && (
            <span aria-hidden className="text-fg-faint">
              ·
            </span>
          )}
          <time dateTime={story.createdAt}>{t.relative(created)}</time>
        </>
      )}
      <span aria-hidden className="text-fg-faint">
        ·
      </span>
      <span>{t.articleCount(count)}</span>
    </p>
  );
}

/** Titre d'un événement dans la langue de l'interface quand l'API en fournit un ; lang/dir d'après sa langue réelle. */
export function StoryTitle({
  story,
  as: Tag = "h3",
  className,
}: {
  story: Story;
  as?: "h2" | "h3";
  className?: string;
}) {
  const { lang: uiLang } = useLocale();
  const title = localTitle(story, uiLang);
  const lang = title.language;
  return (
    <Tag lang={lang} dir={dirOf(lang)} className={cx("headline text-balance", className)}>
      {title.text}
    </Tag>
  );
}

/** Texte d'un résumé, orienté selon sa langue réelle (carte mixte possible). */
export function SummaryText({
  resolved,
  className,
  variant = "summary",
}: {
  resolved: Pick<ResolvedSummary, "text" | "language">;
  className?: string;
  variant?: "summary" | "standfirst";
}) {
  return (
    <p lang={resolved.language} dir={dirOf(resolved.language)} className={cx(variant, "text-pretty", className)}>
      {resolved.text}
    </p>
  );
}

/** Texte affiché quand un événement n'a encore aucun résumé. */
export function SummaryPending({ className }: { className?: string }) {
  const { t } = useLocale();
  return <p className={cx("text-[14px] leading-6 text-fg-subtle", className)}>{t.summaryPending}</p>;
}

export function ModeDot({ mode, className }: { mode: Mode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cx("inline-block size-1.5 shrink-0 rounded-full", mode === "ai" ? "bg-ai" : "bg-fg-faint", className)}
    />
  );
}

/**
 * Provenance du résumé : « ● IA », « ● Rapide · repli », « ● IA · EN ».
 * En cas de repli, une infobulle (souris et clavier) explique ce qui est montré.
 */
export function SummaryTag({ resolved }: { resolved: ResolvedSummary }) {
  const { t, lang } = useLocale();
  const langName = LANGUAGE_NAMES[lang][resolved.language];
  const modeName = t.modes[resolved.mode];
  const label = (
    <>
      <ModeDot mode={resolved.mode} />
      <span className={resolved.mode === "ai" ? "text-ai" : "text-fg-muted"}>{modeName}</span>
      {resolved.fallback !== "none" && (
        <span className="text-fg-subtle">
          · {resolved.fallback === "mode" ? t.fallbackShort : resolved.language.toUpperCase()}
        </span>
      )}
    </>
  );
  const base = "meta inline-flex items-center gap-1.5 font-medium";
  if (resolved.fallback === "none") return <span className={base}>{label}</span>;

  const help =
    resolved.fallback === "mode"
      ? t.fallbackMode(modeName)
      : resolved.fallback === "language"
        ? t.fallbackLanguage(langName)
        : t.fallbackBoth(modeName, langName);
  return (
    <Tooltip content={help}>
      <span tabIndex={0} className={cx(base, "cursor-help")} aria-label={`${modeName}. ${help}`}>
        {label}
      </span>
    </Tooltip>
  );
}

/** Liens http(s) uniques vers les articles d'origine. */
function usableLinks(links: SourceLink[]) {
  const seen = new Set<string>();
  return links.flatMap((l) => {
    const href = safeExternalUrl(l.url);
    if (!href || seen.has(href)) return [];
    seen.add(href);
    return [{ ...l, href }];
  });
}

const externalProps = {
  target: "_blank",
  rel: "noopener noreferrer external",
  referrerPolicy: "no-referrer" as const,
};

/**
 * Sources en liens texte sobres, séparés par des points médians :
 * « Hespress · Le360 · +2 ». L'infobulle donne le titre de l'article.
 */
export function SourceLinks({ links, max = Infinity }: { links: SourceLink[]; max?: number }) {
  const { t } = useLocale();
  const items = usableLinks(links);
  if (items.length === 0) return null;
  const shown = items.slice(0, max);
  const hidden = items.length - shown.length;
  return (
    <ul aria-label={t.sourcesLabel} className="meta flex min-w-0 flex-wrap items-baseline gap-x-1.5">
      {shown.map((l, i) => {
        const name = sourceName(l.source);
        return (
          <Fragment key={l.href}>
            {i > 0 && (
              <li aria-hidden className="text-fg-faint">
                ·
              </li>
            )}
            <li>
              <Tooltip
                content={
                  <span lang={l.language} dir={dirOf(l.language)} className="block text-fg">
                    {l.title}
                  </span>
                }
              >
                <a
                  href={l.href}
                  {...externalProps}
                  aria-label={`${t.readOn(name)} : ${l.title} (${t.newTab})`}
                  className="link-rule font-medium text-fg-muted hover:text-fg"
                >
                  {name}
                </a>
              </Tooltip>
            </li>
          </Fragment>
        );
      })}
      {hidden > 0 && <li className="text-fg-subtle">· {t.moreSources(hidden)}</li>}
    </ul>
  );
}

/** Sources de la une : une ligne par article, nom de la source puis titre, entre filets. */
export function SourceList({ links }: { links: SourceLink[] }) {
  const { t } = useLocale();
  const items = usableLinks(links);
  if (items.length === 0) return null;
  return (
    <ul className="divide-y divide-line">
      {items.map((l) => {
        const name = sourceName(l.source);
        return (
          <li key={l.href} className="py-2.5 first:pt-0 last:pb-0">
            <a
              href={l.href}
              {...externalProps}
              aria-label={`${t.readOn(name)} : ${l.title} (${t.newTab})`}
              className="group block"
            >
              <span className="kicker block text-fg-subtle">{name}</span>
              <span
                lang={l.language}
                dir={dirOf(l.language)}
                className="headline link-rule mt-0.5 block text-[15px] leading-snug group-hover:decoration-current"
              >
                {l.title}
              </span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}
