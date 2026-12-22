import { forwardRef, type ReactNode } from "react";
import { useNow } from "../../hooks/useNow";
import { useLocale } from "../../i18n/LocaleContext";
import { CLOCK_CITIES, HOME_TIME_ZONE } from "../../lib/clocks";
import { ClockRow } from "./WorldClocks";

interface MastheadProps {
  /** Ligne de chiffres du jour (événements, articles, sources). */
  stats?: string;
  /** Langue et thème : en haut à droite. */
  utilities: ReactNode;
  /** Mode de résumé et Digest : à droite de la marque. */
  actions: ReactNode;
}

/**
 * Grand en-tête de une :
 *   chiffres du jour            devise                        langue · thème
 *   ● 20:35 SAMEDI 19 DÉC.   ◷ ◷ ◷   News Hub   ◷ ◷ ◷          Rapide/IA · Digest
 * Les horloges disparaissent sous 1280px ; la marque reste centrée.
 */
export const Masthead = forwardRef<HTMLElement, MastheadProps>(function Masthead({ stats, utilities, actions }, ref) {
  const { t } = useLocale();
  const now = useNow(30_000);
  const time = new Intl.DateTimeFormat(t.locale, { timeZone: HOME_TIME_ZONE, hour: "2-digit", minute: "2-digit" }).format(now);
  const date = new Intl.DateTimeFormat(t.locale, {
    timeZone: HOME_TIME_ZONE,
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(now);

  return (
    <header ref={ref} className="mx-auto w-full max-w-page px-6 lg:px-10">
      {/* Rangée utilitaire */}
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 pt-4">
        <p className="meta truncate">{stats}</p>
        <p className="hidden text-center font-serif text-[15px] text-fg-muted md:block">{t.tagline}</p>
        <div className="flex items-center justify-end gap-1">{utilities}</div>
      </div>

      {/* Rangée principale : heure locale, horloges, marque, horloges, actions */}
      <div className="grid grid-cols-2 items-end gap-x-4 gap-y-4 pb-5 pt-3 lg:grid-cols-[1fr_auto_1fr] lg:gap-6 lg:pt-2">
        <p className="order-2 flex min-w-0 items-center gap-2.5 pb-1 text-[13px] lg:order-none font-medium uppercase tracking-[0.04em] text-fg">
          <span aria-hidden className="relative flex size-2.5 shrink-0">
            <span className="absolute inline-flex size-full rounded-full bg-accent/40 motion-safe:animate-ping" />
            <span className="relative inline-flex size-2.5 rounded-full bg-accent" />
          </span>
          <time dateTime={now.toISOString()} title={t.homeTime} className="tabular-nums">
            {time}
          </time>
          <span className="hidden truncate tabular-nums sm:inline">{date}</span>
        </p>

        <div className="order-1 col-span-2 flex items-end justify-center gap-8 lg:order-none lg:col-span-1">
          <ClockRow cities={CLOCK_CITIES.start} now={now} className="hidden xl:flex" />
          <a
            href="/"
            lang="en"
            dir="ltr"
            className="whitespace-nowrap font-serif text-[2.9rem] font-bold leading-[0.9] sm:text-[3.25rem] tracking-[-0.035em] text-fg lg:text-[4.25rem]"
          >
            {t.appName}
          </a>
          <ClockRow cities={CLOCK_CITIES.end} now={now} className="hidden xl:flex" />
        </div>

        <div className="order-3 flex items-center justify-end gap-2 pb-1 lg:order-none">{actions}</div>
      </div>
    </header>
  );
});
