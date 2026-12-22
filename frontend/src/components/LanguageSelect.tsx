import { Select } from "../design-system/primitives";
import { STRINGS } from "../i18n/strings";
import { useLocale } from "../i18n/LocaleContext";
import { LANGUAGES, type Language } from "../types/story";

/** FR / AR / EN : code compact dans l'en-tête, nom complet dans le menu. */
export function LanguageSelect({ value, onChange }: { value: Language; onChange: (l: Language) => void }) {
  const { t } = useLocale();
  return (
    <Select
      label={t.language}
      value={value}
      onValueChange={onChange}
      renderValue={(v) => <span className="tracking-wide">{v.toUpperCase()}</span>}
      options={LANGUAGES.map((l) => ({ value: l, label: STRINGS[l].languageName, lang: l, hint: l.toUpperCase() }))}
    />
  );
}
