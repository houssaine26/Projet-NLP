import type { Language } from "../types/story";

/** Fuseau de référence de la rédaction (heure affichée à côté de la date). */
export const HOME_TIME_ZONE = "Africa/Casablanca";

export interface City {
  timeZone: string;
  label: Record<Language, string>;
}

/** Villes des horloges, de part et d'autre de la marque (3 à gauche, 3 à droite). */
export const CLOCK_CITIES: { start: City[]; end: City[] } = {
  start: [
    { timeZone: "America/New_York", label: { fr: "N.Y.", ar: "نيويورك", en: "N.Y." } },
    { timeZone: "Europe/Paris", label: { fr: "Paris", ar: "باريس", en: "Paris" } },
    { timeZone: "Africa/Dakar", label: { fr: "Dakar", ar: "داكار", en: "Dakar" } },
  ],
  end: [
    { timeZone: "Asia/Riyadh", label: { fr: "Riyad", ar: "الرياض", en: "Riyadh" } },
    { timeZone: "Asia/Shanghai", label: { fr: "Pékin", ar: "بكين", en: "Beijing" } },
    { timeZone: "Asia/Tokyo", label: { fr: "Tokyo", ar: "طوكيو", en: "Tokyo" } },
  ],
};

/** Heure et minute (0-23, 0-59) d'un instant dans un fuseau donné. */
export function timeIn(timeZone: string, date: Date): { hours: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(
    date,
  );
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return { hours: get("hour") % 24, minutes: get("minute") };
}

/** Angles des aiguilles, en degrés depuis midi. */
export function handAngles({ hours, minutes }: { hours: number; minutes: number }) {
  return { hour: (hours % 12) * 30 + minutes * 0.5, minute: minutes * 6 };
}
