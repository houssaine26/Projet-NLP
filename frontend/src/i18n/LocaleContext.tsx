import { createContext, useContext, type ReactNode } from "react";
import { DirectionProvider } from "@radix-ui/react-direction";
import { dirOf } from "../lib/stories";
import type { Language } from "../types/story";
import { STRINGS, type UiStrings } from "./strings";

interface Locale {
  lang: Language;
  dir: "rtl" | "ltr";
  t: UiStrings;
}

const LocaleContext = createContext<Locale>({ lang: "fr", dir: "ltr", t: STRINGS.fr });

/**
 * Langue de l'interface. DirectionProvider donne le sens de lecture aux
 * primitives Radix (flèches du clavier, alignement des menus en RTL).
 */
export function LocaleProvider({ lang, children }: { lang: Language; children: ReactNode }) {
  const dir = dirOf(lang);
  return (
    <LocaleContext.Provider value={{ lang, dir, t: STRINGS[lang] }}>
      <DirectionProvider dir={dir}>{children}</DirectionProvider>
    </LocaleContext.Provider>
  );
}

export const useLocale = () => useContext(LocaleContext);
