import * as RadixSelect from "@radix-ui/react-select";
import type { ReactNode } from "react";
import { cx } from "./cx";
import { Check, ChevronDown } from "./icons";

export interface SelectOption<V extends string> {
  value: V;
  label: ReactNode;
  /** Texte secondaire à l'autre bout de l'option. */
  hint?: ReactNode;
  /** Langue du libellé (ex. "ar" pour العربية). */
  lang?: string;
}

interface SelectProps<V extends string> {
  value: V;
  onValueChange: (value: V) => void;
  options: SelectOption<V>[];
  /** Nom accessible du contrôle. */
  label: string;
  /** Rendu compact de la valeur dans le bouton (sinon le libellé de l'option). */
  renderValue?: (value: V) => ReactNode;
  className?: string;
}

/** Select accessible (Radix) : clavier, recherche en tapant, portail, RTL. */
export function Select<V extends string>({ value, onValueChange, options, label, renderValue, className }: SelectProps<V>) {
  return (
    <RadixSelect.Root value={value} onValueChange={(v) => onValueChange(v as V)}>
      <RadixSelect.Trigger
        aria-label={label}
        className={cx(
          "inline-flex h-8 items-center gap-1.5 rounded-control ps-2.5 pe-2 text-[13px] font-medium text-fg-muted",
          "transition-colors hover:bg-sunken hover:text-fg data-[state=open]:bg-sunken data-[state=open]:text-fg",
          className,
        )}
      >
        <RadixSelect.Value>{renderValue?.(value)}</RadixSelect.Value>
        <RadixSelect.Icon className="text-fg-subtle">
          <ChevronDown width={14} height={14} />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={6}
          align="end"
          collisionPadding={12}
          className="z-50 min-w-44 overflow-hidden rounded-control border border-line bg-surface shadow-overlay animate-fade-in"
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((o) => (
              <RadixSelect.Item
                key={o.value}
                value={o.value}
                className={cx(
                  "relative flex cursor-default select-none items-center gap-4 py-2 ps-7 pe-2.5 text-[13px] text-fg-muted outline-none",
                  "data-[highlighted]:bg-sunken data-[highlighted]:text-fg data-[state=checked]:text-fg",
                )}
              >
                <RadixSelect.ItemIndicator className="absolute start-2 inline-flex text-fg">
                  <Check width={13} height={13} />
                </RadixSelect.ItemIndicator>
                <RadixSelect.ItemText>
                  <span lang={o.lang}>{o.label}</span>
                </RadixSelect.ItemText>
                {o.hint !== undefined && <span className="ms-auto text-[11px] tabular-nums text-fg-subtle">{o.hint}</span>}
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
