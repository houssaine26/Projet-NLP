import { SegmentedControl, Tooltip, type Segment } from "../design-system/primitives";
import { LANGUAGE_NAMES } from "../i18n/strings";
import { useLocale } from "../i18n/LocaleContext";
import { MODES, type Mode } from "../types/story";

interface ModeSwitchProps {
  mode: Mode;
  onChange: (mode: Mode) => void;
  /** Nombre d'événements visibles sans ce résumé dans la langue active. */
  missing: Record<Mode, number>;
}

/**
 * Rapide (TextRank) / IA (mT5). Un point discret signale qu'un mode manque
 * pour certains événements dans la langue active ; l'infobulle donne le nombre.
 */
export function ModeSwitch({ mode, onChange, missing }: ModeSwitchProps) {
  const { t, lang } = useLocale();
  const langName = LANGUAGE_NAMES[lang][lang];
  const warning = (m: Mode) => (missing[m] > 0 ? t.missingInMode(missing[m], t.modes[m], langName) : null);

  const segments: Segment<Mode>[] = MODES.map((m) => ({
    value: m,
    label: (
      <>
        {t.modes[m]}
        {missing[m] > 0 && <span aria-hidden className="size-1 rounded-full bg-current opacity-50" />}
        {warning(m) && <span className="sr-only"> ({warning(m)})</span>}
      </>
    ),
  }));

  return (
    <SegmentedControl
      label={t.summaryMode}
      value={mode}
      onValueChange={onChange}
      segments={segments}
      renderItem={(item, s) => (
        <Tooltip
          side="bottom"
          content={
            <>
              <span className="block font-medium text-fg">{t.methods[s.value]}</span>
              {t.modeHelp[s.value]}
              {warning(s.value) && <span className="mt-1.5 block">{warning(s.value)}</span>}
            </>
          }
        >
          {item}
        </Tooltip>
      )}
    />
  );
}
