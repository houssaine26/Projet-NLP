import type { ReactElement } from "react";
import { cx } from "../../design-system/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { stableHash } from "../../lib/stories";
import { sourceName, uniqueSources } from "../../lib/sources";
import type { Story } from "../../types/story";

/**
 * Photo d'un événement, si le backend en fournit un jour (non prévu par le
 * contrat actuel : StoryOut n'a pas de champ image).
 */
export interface StoryPhoto {
  src: string;
  alt: string;
  credit?: string;
}

type Ratio = "wide" | "landscape" | "square";
const ratios: Record<Ratio, string> = { wide: "aspect-[16/10]", landscape: "aspect-[4/3]", square: "aspect-square" };

/* Motifs abstraits, tracés en currentColor (crème) sur le fond de la rubrique. */
const patterns: ((seed: number) => ReactElement)[] = [
  // Arcs concentriques
  (seed) => (
    <g fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.28">
      {Array.from({ length: 14 }, (_, i) => (
        <circle key={i} cx={320 + (seed % 60)} cy={250} r={24 + i * 22} />
      ))}
    </g>
  ),
  // Trame de points (demi-teinte)
  (seed) => {
    const fx = 80 + (seed % 240);
    return (
      <g fill="currentColor" opacity="0.32">
        {Array.from({ length: 16 * 12 }, (_, i) => {
          const x = (i % 16) * 26 + 8;
          const y = Math.floor(i / 16) * 26 + 8;
          const d = Math.hypot(x - fx, y - 120);
          return <circle key={i} cx={x} cy={y} r={Math.max(0.6, 7 - d / 40)} />;
        })}
      </g>
    );
  },
  // Hachures et disque
  (seed) => (
    <g>
      <g stroke="currentColor" strokeWidth="1" opacity="0.22">
        {Array.from({ length: 40 }, (_, i) => (
          <line key={i} x1={i * 18 - 200} y1="0" x2={i * 18} y2="300" />
        ))}
      </g>
      <circle cx={110 + (seed % 180)} cy={130} r="86" fill="currentColor" opacity="0.16" />
    </g>
  ),
  // Barres (lecture « données »)
  (seed) => (
    <g fill="currentColor" opacity="0.3">
      {Array.from({ length: 18 }, (_, i) => {
        const h = 40 + ((seed >> (i % 24)) % 170);
        return <rect key={i} x={14 + i * 21.5} y={300 - h} width="12" height={h} />;
      })}
    </g>
  ),
];

interface StoryVisualProps {
  story: Story;
  ratio?: Ratio;
  photo?: StoryPhoto;
  /** Afficher la légende sous l'image. */
  caption?: boolean;
  className?: string;
}

/**
 * Visuel d'un événement. Sans photo, un visuel éditorial est généré
 * (motif abstrait sur la couleur de la rubrique) : il est présenté comme tel,
 * jamais comme une photo d'actualité.
 */
export function StoryVisual({ story, ratio = "landscape", photo, caption = true, className }: StoryVisualProps) {
  const { t } = useLocale();
  const seed = stableHash(story.id);
  const category = t.categories[story.category];
  const sources = uniqueSources(story.sources).map(sourceName);

  return (
    <figure className={cx("min-w-0", className)}>
      {photo ? (
        <img
          src={photo.src}
          alt={photo.alt}
          loading="lazy"
          decoding="async"
          className={cx("w-full bg-sunken object-cover", ratios[ratio])}
        />
      ) : (
        <div
          role="img"
          aria-label={`${t.visualLabel} : ${category}`}
          className={cx("relative w-full overflow-hidden", ratios[ratio])}
          style={{ backgroundColor: `rgb(var(--visual-${story.category}))`, color: "rgb(var(--visual-ink))" }}
        >
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
            {patterns[seed % patterns.length]!(seed)}
          </svg>
          <span className="absolute start-4 top-3.5 text-[10px] font-semibold uppercase tracking-[0.14em] opacity-80">
            {t.appName}
          </span>
          <span className="absolute bottom-3 end-4 text-[11px] tabular-nums opacity-80">
            {t.articleCount(Math.max(story.links.length, 1))}
          </span>
          <span className="absolute bottom-2.5 start-4 font-serif text-[clamp(1.4rem,4.5cqw,2.6rem)] italic leading-none">
            {category}
          </span>
        </div>
      )}
      {caption && (
        <figcaption className="meta mt-2 truncate">
          {photo?.credit ?? t.visualCaption(category, sources.join(", "))}
        </figcaption>
      )}
    </figure>
  );
}
