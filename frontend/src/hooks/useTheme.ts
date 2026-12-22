import { useCallback, useEffect, useState } from "react";

export type Theme = "light" | "dark";
const KEY = "newshub:theme";

/** Thème clair « papier » par défaut ; le sombre est mémorisé dans localStorage (voir index.html). */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme === "dark" ? "dark" : "light"));

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.dataset.theme = "dark";
    else delete root.dataset.theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#121211" : "#F6F3EC");
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* stockage indisponible */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === "dark" ? "light" : "dark")), []);
  return { theme, toggle };
}
