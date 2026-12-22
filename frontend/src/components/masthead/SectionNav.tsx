import type { ReactNode } from "react";
import { cx } from "../../design-system/primitives";
import { useLocale } from "../../i18n/LocaleContext";

interface SectionNavProps {
  /** true quand le grand en-tête n'est plus visible : la marque et les actions passent ici. */
  compact: boolean;
  categories: ReactNode;
  views: ReactNode;
  actions: ReactNode;
}

/**
 * Barre de rubriques collante, entre deux filets pointillés.
 * Au défilement, une marque compacte et les actions (mode, digest) apparaissent.
 */
export function SectionNav({ compact, categories, views, actions }: SectionNavProps) {
  const { t } = useLocale();
  return (
    <div className="sticky top-0 z-30 bg-canvas">
      <div className="mx-auto max-w-page px-6 lg:px-10">
        <nav className="flex h-categorybar items-center gap-6 border-y border-dotted border-fg-faint/70">
          <a
            href="/"
            lang="en"
            dir="ltr"
            aria-hidden={!compact}
            tabIndex={compact ? 0 : -1}
            className={cx(
              "shrink-0 font-serif text-[20px] font-bold tracking-[-0.03em] text-fg transition-[opacity,margin,width] duration-200",
              compact ? "opacity-100" : "pointer-events-none -me-6 w-0 overflow-hidden opacity-0",
            )}
          >
            {t.appName}
          </a>
          <div className="flex min-w-0 flex-1 justify-center">{categories}</div>
          <div className="flex shrink-0 items-center gap-3 border-s border-line ps-4">{views}</div>
          {compact && <div className="hidden shrink-0 items-center gap-2 lg:flex">{actions}</div>}
        </nav>
      </div>
    </div>
  );
}
