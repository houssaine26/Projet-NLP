import { useState } from "react";
import { cx } from "../../design-system/primitives";
import { useLocale } from "../../i18n/LocaleContext";
import { safeExternalUrl } from "../../lib/stories";
import { sourceName } from "../../lib/sources";
import type { Story } from "../../types/story";

type Ratio = "wide" | "landscape" | "square";
const ratios: Record<Ratio, string> = { wide: "aspect-[16/10]", landscape: "aspect-[4/3]", square: "aspect-square" };

interface StoryVisualProps {
  story: Story;
  ratio?: Ratio;
  className?: string;
}

/**
 * Photo d'un événement : lien direct vers celle de la source, avec son crédit.
 * Sans photo, ou si elle ne se charge pas, rien n'est affiché.
 * Certains sites (ex. Kech24) refusent l'affichage de leurs photos ailleurs : on respecte
 * ce refus, sans masquer le référent (referrerPolicy) pour le contourner.
 */
export function StoryVisual({ story, ratio = "landscape", className }: StoryVisualProps) {
  const { t } = useLocale();
  const [failed, setFailed] = useState<string | null>(null); // adresse de la photo qui n'a pas chargé
  const photo = safeExternalUrl(story.imageUrl ?? "");
  if (!photo || !story.imageSource || photo === failed) return null;

  return (
    <figure className={cx("min-w-0", className)}>
      <img
        src={photo}
        alt="" // le titre et le crédit sont déjà lus à côté
        onError={() => setFailed(photo)}
        loading="lazy"
        decoding="async"
        className={cx("w-full bg-sunken object-cover", ratios[ratio])}
      />
      <figcaption className="meta mt-2 truncate">{t.photoCredit(sourceName(story.imageSource))}</figcaption>
    </figure>
  );
}
