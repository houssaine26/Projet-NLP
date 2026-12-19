import type { Config } from "tailwindcss";

// Toutes les valeurs viennent de src/styles/tokens.css et typography.css.
const rgb = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`;

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: rgb("canvas"),
        surface: rgb("surface"),
        sunken: rgb("sunken"),
        fg: rgb("fg"),
        "fg-muted": rgb("fg-muted"),
        "fg-subtle": rgb("fg-subtle"),
        "fg-faint": rgb("fg-faint"),
        accent: rgb("accent"),
        "on-accent": rgb("on-accent"),
        ai: rgb("ai"),
        line: rgb("line"),
        "line-strong": rgb("line-strong"),
      },
      fontFamily: {
        sans: "var(--font-sans)",
        serif: "var(--font-serif)",
        arabic: "var(--font-arabic)",
      },
      borderRadius: {
        DEFAULT: "var(--radius-control)",
        control: "var(--radius-control)",
      },
      boxShadow: { overlay: "var(--shadow-overlay)" },
      maxWidth: { page: "var(--page-width)" },
      spacing: {
        masthead: "var(--masthead-height)",
        categorybar: "var(--categorybar-height)",
      },
      keyframes: {
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "rise-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "dialog-in": {
          from: { opacity: "0", transform: "translate(-50%, -48%)" },
          to: { opacity: "1", transform: "translate(-50%, -50%)" },
        },
      },
      animation: {
        "fade-in": "fade-in 140ms ease-out",
        "rise-in": "rise-in 200ms ease-out",
        "dialog-in": "dialog-in 180ms ease-out",
      },
    },
  },
  plugins: [],
} satisfies Config;
