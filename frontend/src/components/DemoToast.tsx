import { useState } from "react";
import { Icon } from "../design-system/primitives";
import { useLocale } from "../i18n/LocaleContext";

interface DemoToastProps {
  /** true si les mocks sont forcés (VITE_USE_MOCKS=true) : pas de « Réessayer ». */
  forced: boolean;
  detail?: string;
  onRetry: () => void;
}

/** Signal discret, une ligne, en bas de l'écran : données d'exemple affichées. */
export function DemoToast({ forced, detail, onRetry }: DemoToastProps) {
  const { t } = useLocale();
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  return (
    <div
      role="status"
      className="fixed bottom-5 start-5 z-40 flex max-w-[calc(100vw-2.5rem)] items-center gap-3 rounded-control border border-line bg-surface py-1 pe-1 ps-3.5 text-[12px] shadow-overlay animate-rise-in"
    >
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" />
      <span className="truncate">
        <span className="font-semibold text-fg">{t.demoLabel}</span>
        <span className="text-fg-subtle"> · {forced ? t.demoForced : t.demoText}</span>
        {detail && (
          <span dir="ltr" className="ms-1 font-mono text-[11px] text-fg-subtle">
            ({detail})
          </span>
        )}
      </span>
      {!forced && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-7 shrink-0 items-center gap-1 px-2 font-medium text-fg underline decoration-line underline-offset-[3px] transition-colors hover:decoration-fg"
        >
          <Icon.Refresh width={12} height={12} />
          {t.retry}
        </button>
      )}
      <button
        type="button"
        onClick={() => setHidden(true)}
        aria-label={t.dismiss}
        className="inline-flex size-7 shrink-0 items-center justify-center text-fg-subtle transition-colors hover:bg-sunken hover:text-fg"
      >
        <Icon.Close width={12} height={12} />
      </button>
    </div>
  );
}
