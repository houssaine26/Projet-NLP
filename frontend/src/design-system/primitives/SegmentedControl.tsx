import * as RadioGroup from "@radix-ui/react-radio-group";
import type { ReactElement, ReactNode } from "react";
import { cx } from "./cx";

export interface Segment<V extends string> {
  value: V;
  label: ReactNode;
}

interface SegmentedControlProps<V extends string> {
  value: V;
  onValueChange: (value: V) => void;
  segments: Segment<V>[];
  label: string;
  className?: string;
  /** Enveloppe de chaque option (pour un Tooltip). */
  renderItem?: (item: ReactElement, segment: Segment<V>) => ReactNode;
}

/**
 * Choix unique en ligne (Radix RadioGroup) : cadre d'un filet, option active
 * en encre pleine. Flèches du clavier, un seul arrêt de tabulation, RTL.
 * L'état coché se lit sur aria-checked (un Tooltip remplace data-state).
 */
export function SegmentedControl<V extends string>({
  value,
  onValueChange,
  segments,
  label,
  className,
  renderItem,
}: SegmentedControlProps<V>) {
  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(v) => onValueChange(v as V)}
      aria-label={label}
      orientation="horizontal"
      className={cx("inline-grid h-8 auto-cols-fr grid-flow-col rounded-control border border-line p-0.5", className)}
    >
      {segments.map((s) => {
        const item = (
          <RadioGroup.Item
            key={s.value}
            value={s.value}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-[1px] px-3 text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg aria-checked:bg-fg aria-checked:text-canvas"
          >
            {s.label}
          </RadioGroup.Item>
        );
        return renderItem ? (
          <span key={s.value} className="contents">
            {renderItem(item, s)}
          </span>
        ) : (
          item
        );
      })}
    </RadioGroup.Root>
  );
}
