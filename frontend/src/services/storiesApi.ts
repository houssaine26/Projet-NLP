/**
 * Client de l'API FastAPI (backend/app/api).
 *
 *   GET {BASE}/stories?lang=&mode=&category=&limit=   → StoryOut[]
 *   GET {BASE}/digest/today?lang=&mode=&size=         → StoryOut[]
 *
 * Configuration (voir frontend/.env.example) :
 *   VITE_API_BASE_URL    base de l'API, "/api" par défaut (proxy Vite en dev)
 *   VITE_USE_MOCKS       auto (défaut) | true | false
 *   VITE_API_TIMEOUT_MS  délai maximal d'une requête (8000 par défaut)
 */
import { buildStories, parseStoryOutList, type StoryOutPage } from "../lib/stories";
import { mockDigest, mockListStories } from "../mocks/stories.mock";
import { LANGUAGES, MODES, type Language, type Mode, type Story, type StoryOut } from "../types/story";

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/+$/, "");
const TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS) || 8000;

export type DataMode = "auto" | "mock" | "api";
export const DATA_MODE: DataMode =
  import.meta.env.VITE_USE_MOCKS === "true" ? "mock" : import.meta.env.VITE_USE_MOCKS === "false" ? "api" : "auto";

/** Nombre maximal d'événements chargés pour le fil. */
const STORY_LIMIT = 100;
/** Latence simulée des mocks, pour voir les skeletons. */
const MOCK_DELAY_MS = 350;

export type ApiErrorKind = "timeout" | "network" | "http" | "invalid" | "aborted";

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type DataSource = "api" | "mock";

export interface LoadResult<T> {
  data: T;
  source: DataSource;
  /** En mode auto, l'erreur de l'API qui a déclenché le repli sur les mocks. */
  fallbackReason?: ApiError;
}

interface RequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

type Params = Record<string, string | number | undefined | null>;

async function getJson(path: string, params: Params, { signal, timeoutMs = TIMEOUT_MS }: RequestOptions) {
  const query = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") query.set(k, String(v));

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    const res = await fetch(`${API_BASE_URL}${path}?${query}`, {
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!res.ok) throw new ApiError("http", `HTTP ${res.status} sur ${path}`, res.status);
    try {
      return (await res.json()) as unknown;
    } catch {
      throw new ApiError("invalid", `Réponse non JSON sur ${path}`);
    }
  } catch (e) {
    if (e instanceof ApiError) throw e;
    if (timedOut) throw new ApiError("timeout", `Pas de réponse après ${timeoutMs} ms`);
    if (signal?.aborted) throw new ApiError("aborted", "Requête annulée");
    throw new ApiError("network", e instanceof Error ? e.message : "Erreur réseau");
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

function parseList(data: unknown, path: string): StoryOut[] {
  try {
    return parseStoryOutList(data);
  } catch (e) {
    throw new ApiError("invalid", `Réponse inattendue sur ${path} : ${(e as Error).message}`);
  }
}

export async function fetchStories(
  lang: Language,
  mode: Mode,
  opts: RequestOptions & { limit?: number } = {},
): Promise<StoryOut[]> {
  const data = await getJson("/stories", { lang, mode, limit: opts.limit ?? STORY_LIMIT }, opts);
  return parseList(data, "/stories");
}

export async function fetchDigest(
  lang: Language,
  mode: Mode,
  size: number,
  opts: RequestOptions = {},
): Promise<StoryOut[]> {
  const data = await getJson("/digest/today", { lang, mode, size }, opts);
  return parseList(data, "/digest/today");
}

// ---------- Mocks et repli ----------

function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener(
      "abort",
      () => {
        clearTimeout(t);
        reject(new ApiError("aborted", "Requête annulée"));
      },
      { once: true },
    );
  });
}

async function withFallback<T>(
  fromApi: () => Promise<T>,
  fromMock: () => T,
  signal?: AbortSignal,
): Promise<LoadResult<T>> {
  if (DATA_MODE === "mock") {
    await delay(MOCK_DELAY_MS, signal);
    return { data: fromMock(), source: "mock" };
  }
  try {
    return { data: await fromApi(), source: "api" };
  } catch (e) {
    const err = e instanceof ApiError ? e : new ApiError("network", String(e));
    if (DATA_MODE === "api" || err.kind === "aborted") throw err;
    console.warn("[News Hub] API indisponible, données de démo utilisées :", err.message);
    return { data: fromMock(), source: "mock", fallbackReason: err };
  }
}

/**
 * Charge tous les événements avec tous leurs résumés : une requête par couple
 * (langue, mode), soit 6 petites requêtes en parallèle sur des données déjà
 * calculées. Changer ensuite de langue ou de mode est instantané.
 */
export function loadStories(opts: RequestOptions = {}): Promise<LoadResult<Story[]>> {
  const combos = LANGUAGES.flatMap((language) => MODES.map((mode) => ({ language, mode })));
  return withFallback(
    async () => {
      const pages: StoryOutPage[] = await Promise.all(
        combos.map(async ({ language, mode }) => ({ language, mode, items: await fetchStories(language, mode, opts) })),
      );
      return buildStories(pages);
    },
    () => buildStories(combos.map(({ language, mode }) => ({ language, mode, items: mockListStories(language, mode) }))),
    opts.signal,
  );
}

/** Ordre du digest du jour (ids), selon l'API. */
export function loadDigest(
  lang: Language,
  mode: Mode,
  size: number,
  opts: RequestOptions = {},
): Promise<LoadResult<StoryOut[]>> {
  return withFallback(
    () => fetchDigest(lang, mode, size, opts),
    () => mockDigest(lang, mode, size),
    opts.signal,
  );
}
