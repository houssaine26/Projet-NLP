import * as RadixTabs from "@radix-ui/react-tabs";
import type { ReactNode } from "react";
import { cx } from "./cx";

export const Tabs = RadixTabs.Root;
export const TabsContent = RadixTabs.Content;

/** Onglets soulignés (vue Fil / Comparer). */
export function TabsList({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <RadixTabs.List aria-label={label} className={cx("inline-flex items-center gap-0.5", className)}>
      {children}
    </RadixTabs.List>
  );
}

export function TabsTrigger({ value, children }: { value: string; children: ReactNode }) {
  return (
    <RadixTabs.Trigger
      value={value}
      className={cx(
        "relative inline-flex h-categorybar items-center gap-1.5 whitespace-nowrap px-2 text-[13px] font-medium text-fg-subtle transition-colors",
        "after:absolute after:inset-x-2 after:-bottom-px after:h-0.5 after:bg-fg after:opacity-0 after:transition-opacity",
        "hover:text-fg data-[state=active]:text-fg data-[state=active]:after:opacity-100",
      )}
    >
      {children}
    </RadixTabs.Trigger>
  );
}
