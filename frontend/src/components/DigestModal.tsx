import { useEffect, useMemo, useState } from "react";
import { Button, Dialog, DialogClose, DialogContent, DialogTrigger, Icon, Skeleton } from "../design-system/primitives";
import { useDigest } from "../hooks/useStories";
import { useLocale } from "../i18n/LocaleContext";
import { buildStories, localTitle, readingMinutes, resolveSummary } from "../lib/stories";
import { sourceName, uniqueSources } from "../lib/sources";
import type { Mode, Story } from "../types/story";
import { StoryTitle, SummaryPending, SummaryTag, SummaryText } from "./story/StoryParts";

const DIGEST_SIZE = 6;

interface DigestModalProps {
  /** Événements déjà chargés (avec tous leurs résumés), pour les replis. */
  stories: Story[];
  mode: Mode;
}

type CopyState = "idle" | "done" | "failed";

/** « Digest 2 min » : briefing numéroté des événements les plus couverts (GET /api/digest/today). */
export function DigestModal({ stories, mode }: DigestModalProps) {
  const { t, lang } = useLocale();
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState<CopyState>("idle");
  const digest = useDigest(lang, mode, DIGEST_SIZE, open);

  const entries = useMemo(() => {
    const known = new Map(stories.map((s) => [s.id, s]));
    return digest.items.map((item) => {
      const story = known.get(item.id) ?? buildStories([{ language: lang, mode, items: [item] }])[0]!;
      return { story, resolved: resolveSummary(story, mode, lang) };
    });
  }, [digest.items, stories, lang, mode]);

  useEffect(() => {
    if (copy === "idle") return;
    const timer = setTimeout(() => setCopy("idle"), 2000);
    return () => clearTimeout(timer);
  }, [copy]);

  const minutes = readingMinutes(entries.flatMap((e) => [localTitle(e.story, lang).text, e.resolved?.text ?? ""]));
  const date = new Intl.DateTimeFormat(t.locale, { weekday: "long", day: "numeric", month: "long" }).format(new Date());

  async function copyBriefing() {
    const text = [
      `${t.appName} · ${t.digestTitle} · ${date}`,
      ...entries.map(({ story, resolved }, i) =>
        [
          `${i + 1}. ${localTitle(story, lang).text}`,
          resolved?.text ?? t.summaryPending,
          `${t.sourcesLabel} : ${story.links.map((l) => `${sourceName(l.source)} ${l.url}`).join(" · ")}`,
        ].join("\n"),
      ),
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopy("done");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="accent">
          <Icon.Clock width={14} height={14} />
          <span className="hidden sm:inline">{t.digestButton}</span>
        </Button>
      </DialogTrigger>
      <DialogContent
        eyebrow={t.digestButton}
        title={t.digestTitle}
        description={digest.status === "success" && entries.length > 0 ? t.digestMeta(date, minutes) : date}
        closeLabel={t.close}
        footer={
          <>
            <span aria-live="polite" className="meta me-auto">
              {copy === "done" ? t.copied : copy === "failed" ? t.copyFailed : ""}
            </span>
            <Button onClick={copyBriefing} disabled={digest.status !== "success" || entries.length === 0}>
              {copy === "done" ? <Icon.Check width={14} height={14} /> : <Icon.Copy width={14} height={14} />}
              {t.copy}
            </Button>
            <DialogClose asChild>
              <Button variant="ink">{t.close}</Button>
            </DialogClose>
          </>
        }
      >
        {digest.status === "loading" && (
          <div className="space-y-8" aria-busy="true" aria-label={t.loading}>
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="grid grid-cols-[2.5rem_1fr] gap-x-4">
                <Skeleton className="h-8 w-6" />
                <div className="space-y-2">
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3.5 w-full" />
                  <Skeleton className="h-3.5 w-5/6" />
                </div>
              </div>
            ))}
          </div>
        )}

        {digest.status === "error" && (
          <div className="py-10 text-center">
            <p className="text-[15px] text-fg-muted">{t.errorText}</p>
            <Button className="mt-5" onClick={digest.reload}>
              <Icon.Refresh width={14} height={14} />
              {t.retry}
            </Button>
          </div>
        )}

        {digest.status === "success" && entries.length === 0 && (
          <p className="py-10 text-center text-[15px] text-fg-muted">{t.digestEmpty}</p>
        )}

        {digest.status === "success" && entries.length > 0 && (
          <ol className="divide-y divide-line">
            {entries.map(({ story, resolved }, i) => (
              <li key={story.id} className="grid grid-cols-[2.75rem_1fr] gap-x-4 py-6 first:pt-0 last:pb-0">
                <span aria-hidden className="font-serif text-[2.25rem] font-medium leading-none tabular-nums text-accent">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="kicker text-fg-subtle">{t.categories[story.category]}</p>
                  <StoryTitle story={story} className="mt-1.5 text-[1.35rem] leading-[1.18]" />
                  {resolved ? (
                    <SummaryText resolved={resolved} className="mt-2 text-[15px] leading-[1.68]" />
                  ) : (
                    <SummaryPending className="mt-2" />
                  )}
                  <p className="meta mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    {resolved && (
                      <>
                        <SummaryTag resolved={resolved} />
                        <span aria-hidden className="text-fg-faint">·</span>
                      </>
                    )}
                    <span>{uniqueSources(story.sources).map(sourceName).join(" · ")}</span>
                  </p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </DialogContent>
    </Dialog>
  );
}
