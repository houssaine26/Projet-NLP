import { cx } from "./cx";

/** Bloc animé ; masqué aux lecteurs d'écran (le conteneur porte aria-busy). */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cx("block bg-sunken motion-safe:animate-pulse", className)} />;
}
