import * as RadioGroup from "@radix-ui/react-radio-group";
import { useLocale } from "../i18n/LocaleContext";
import { CATEGORIES, isCategory, type Category } from "../types/story";

const ALL = "all";

interface CategoryBarProps {
  value: Category | null;
  onChange: (c: Category | null) => void;
  counts: Partial<Record<Category, number>>;
  total: number;
}

/**
 * Rubriques centrées (Radix RadioGroup : flèches, un seul arrêt de tabulation).
 * La rubrique active passe en couleur d'accent et en gras (pas seulement la couleur) ;
 * défilement horizontal sans barre visible quand la place manque.
 */
export function CategoryBar({ value, onChange, counts, total }: CategoryBarProps) {
  const { t } = useLocale();
  const items: { value: string; label: string; count: number }[] = [
    { value: ALL, label: t.allCategories, count: total },
    ...CATEGORIES.filter((c) => (counts[c] ?? 0) > 0 || c === value).map((c) => ({
      value: c,
      label: t.categories[c],
      count: counts[c] ?? 0,
    })),
  ];

  return (
    <div className="scrollbar-none fade-x min-w-0 overflow-x-auto">
      <RadioGroup.Root
        value={value ?? ALL}
        onValueChange={(v) => onChange(isCategory(v) ? v : null)}
        aria-label={t.categoriesLabel}
        orientation="horizontal"
        loop
        className="mx-auto flex w-max items-stretch gap-7 pe-8"
      >
        {items.map((i) => (
          <RadioGroup.Item
            key={i.value}
            value={i.value}
            className="inline-flex h-categorybar shrink-0 items-center gap-1 text-[14.5px] text-fg-muted transition-colors hover:text-fg aria-checked:font-semibold aria-checked:text-accent focus-visible:ring-offset-0"
          >
            {i.label}
            <sup className="text-[10px] font-normal tabular-nums text-fg-faint">{i.count}</sup>
          </RadioGroup.Item>
        ))}
      </RadioGroup.Root>
    </div>
  );
}
