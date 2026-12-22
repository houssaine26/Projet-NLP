import { Button, Icon, Tooltip } from "../design-system/primitives";
import type { Theme } from "../hooks/useTheme";
import { useLocale } from "../i18n/LocaleContext";

export function ThemeToggle({ theme, onToggle }: { theme: Theme; onToggle: () => void }) {
  const { t } = useLocale();
  const label = theme === "dark" ? t.themeToLight : t.themeToDark;
  return (
    <Tooltip content={label} side="bottom">
      <Button variant="ghost" size="icon" aria-label={label} onClick={onToggle}>
        {theme === "dark" ? <Icon.Sun width={15} height={15} /> : <Icon.Moon width={15} height={15} />}
      </Button>
    </Tooltip>
  );
}
