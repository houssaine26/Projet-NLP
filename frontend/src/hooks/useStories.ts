import { useCallback, useEffect, useState } from "react";
import { ApiError, loadDigest, loadStories, type DataSource } from "../services/storiesApi";
import type { Language, Mode, Story, StoryOut } from "../types/story";

export type LoadStatus = "loading" | "success" | "error";

export interface StoriesState {
  status: LoadStatus;
  stories: Story[];
  source: DataSource | null;
  /** Erreur bloquante (mode API strict) ou raison du repli sur les mocks. */
  error: ApiError | null;
  reload: () => void;
}

/** Charge une seule fois tous les événements avec summaries[mode][langue]. */
export function useStories(): StoriesState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<StoriesState, "reload">>({
    status: "loading",
    stories: [],
    source: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: "loading" }));
    loadStories({ signal: controller.signal })
      .then((r) => setState({ status: "success", stories: r.data, source: r.source, error: r.fallbackReason ?? null }))
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.kind === "aborted") return;
        setState({
          status: "error",
          stories: [],
          source: null,
          error: e instanceof ApiError ? e : new ApiError("network", String(e)),
        });
      });
    return () => controller.abort();
  }, [attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}

export interface DigestState {
  status: LoadStatus;
  items: StoryOut[];
  reload: () => void;
}

/** Le digest du jour (ordre de l'API), chargé seulement quand `enabled`. */
export function useDigest(lang: Language, mode: Mode, size: number, enabled: boolean): DigestState {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<Omit<DigestState, "reload">>({ status: "loading", items: [] });

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState({ status: "loading", items: [] });
    loadDigest(lang, mode, size, { signal: controller.signal })
      .then((r) => setState({ status: "success", items: r.data }))
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.kind === "aborted") return;
        setState({ status: "error", items: [] });
      });
    return () => controller.abort();
  }, [lang, mode, size, enabled, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
