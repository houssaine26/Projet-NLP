import { Tooltip, cx } from "../../design-system/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { handAngles, timeIn, type City } from "../../lib/clocks";

const pad = (n: number) => String(n).padStart(2, "0");

/** Horloge analogique : cadran à filet, aiguilles d'encre, axe d'accent. */
function AnalogClock({ city, now }: { city: City; now: Date }) {
  const { lang } = useLocale();
  const time = timeIn(city.timeZone, now);
  const { hour, minute } = handAngles(time);
  const label = city.label[lang];
  const digital = `${pad(time.hours)}:${pad(time.minutes)}`;

  return (
    <Tooltip content={`${label} · ${digital}`} side="bottom">
      <li tabIndex={0} className="flex flex-col items-center gap-1.5 rounded-control outline-offset-4">
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-fg-muted">{label}</span>
        <svg viewBox="0 0 32 32" className="size-9" role="img" aria-label={`${label}, ${digital}`}>
          <circle cx="16" cy="16" r="15" className="fill-surface stroke-line" strokeWidth="1" />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1="16" y1="2.5" x2="16" y2="4.5" transform={`rotate(${a} 16 16)`} className="stroke-fg-faint" strokeWidth="1" />
          ))}
          <line x1="16" y1="16" x2="16" y2="8.5" transform={`rotate(${hour} 16 16)`} className="stroke-fg" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="16" y1="17.5" x2="16" y2="5" transform={`rotate(${minute} 16 16)`} className="stroke-fg" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="16" cy="16" r="1.4" className="fill-accent" />
        </svg>
      </li>
    </Tooltip>
  );
}

/** Une rangée d'horloges (3 villes de part et d'autre de la marque). */
export function ClockRow({ cities, now, className }: { cities: City[]; now: Date; className?: string }) {
  const { t } = useLocale();
  return (
    <ul aria-label={t.clocksLabel} className={cx("flex items-end gap-6", className)}>
      {cities.map((c) => (
        <AnalogClock key={c.timeZone} city={c} now={now} />
      ))}
    </ul>
  );
}
