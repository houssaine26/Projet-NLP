import * as RadixDialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { Close } from "./icons";

export const Dialog = RadixDialog.Root;
export const DialogTrigger = RadixDialog.Trigger;
export const DialogClose = RadixDialog.Close;

interface DialogContentProps {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  closeLabel: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** Modale Radix : focus piégé, Échap pour fermer, titre et description annoncés. */
export function DialogContent({ eyebrow, title, description, closeLabel, footer, children, className }: DialogContentProps) {
  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay className="fixed inset-0 z-40 bg-fg/40 animate-fade-in" />
      <RadixDialog.Content
        className={cx(
          "fixed left-1/2 top-1/2 z-50 flex max-h-[min(88vh,56rem)] w-[min(calc(100vw-2rem),46rem)] -translate-x-1/2 -translate-y-1/2 flex-col",
          "border border-line bg-surface shadow-overlay animate-dialog-in focus:outline-none",
          className,
        )}
      >
        <header className="flex items-start gap-6 border-t-[3px] border-fg px-8 pb-5 pt-6">
          <div className="min-w-0 flex-1">
            {eyebrow && <p className="kicker mb-2 text-accent">{eyebrow}</p>}
            <RadixDialog.Title className="headline headline-xl text-[2.1rem] leading-[1.05]">{title}</RadixDialog.Title>
            {description && (
              <RadixDialog.Description className="mt-2 text-[13px] tabular-nums text-fg-subtle">
                {description}
              </RadixDialog.Description>
            )}
          </div>
          <RadixDialog.Close
            aria-label={closeLabel}
            className="-me-2 inline-flex size-8 shrink-0 items-center justify-center rounded-control text-fg-subtle transition-colors hover:bg-sunken hover:text-fg"
          >
            <Close width={16} height={16} />
          </RadixDialog.Close>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-8 py-6">{children}</div>
        {footer && <footer className="flex items-center justify-end gap-2 border-t border-line px-8 py-4">{footer}</footer>}
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}
