/** Noms affichés des sources (clé = champ "name" de pipeline/collector/sources.yaml). */
const SOURCE_NAMES: Record<string, string> = {
  hespress: "Hespress",
  "hespress-en": "Hespress English",
  le360: "Le360",
  medias24: "Médias24",
  lematin: "Le Matin",
  mwn: "Morocco World News",
  telquel: "TelQuel",
  akhbarona: "Akhbarona",
  alakhbar: "Al Akhbar",
  aujourdhui: "Aujourd'hui le Maroc",
};

export function sourceName(key: string): string {
  return (
    SOURCE_NAMES[key] ??
    key
      .split(/[-_]/)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ")
  );
}

/** Sources sans doublon, dans l'ordre d'apparition. */
export const uniqueSources = (sources: string[]): string[] => [...new Set(sources)];
