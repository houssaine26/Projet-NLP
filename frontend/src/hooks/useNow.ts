import { useEffect, useState } from "react";

/** L'heure courante, rafraîchie toutes les `intervalMs` (alignée sur la minute par défaut). */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    // Premier tick aligné sur le début de la prochaine période, puis régulier.
    const first = setTimeout(() => {
      setNow(new Date());
      interval = setInterval(() => setNow(new Date()), intervalMs);
    }, intervalMs - (Date.now() % intervalMs));
    return () => {
      clearTimeout(first);
      if (interval) clearInterval(interval);
    };
  }, [intervalMs]);
  return now;
}
