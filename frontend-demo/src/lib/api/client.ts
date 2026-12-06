/**
 * Low-level HTTP client simulation. Mimics latency, Accept-Language,
 * bearer-token auth and error envelopes of the CollegeCare REST API v1.
 */
export class ApiError extends Error {
  status: number;
  code: string;
  fieldErrors?: Record<string, string>;
  constructor(status: number, code: string, message: string, fieldErrors?: Record<string, string>) {
    super(message);
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

export const API_BASE = "/api/v1";
const SESSION_KEY = "collegecare.session";
const LANG_KEY = "collegecare.lang";

export function lang(): "en" | "ar" {
  if (typeof window === "undefined") return "en";
  return (window.localStorage.getItem(LANG_KEY) as "en" | "ar") || "en";
}

/** Pick the message in the language sent in the Accept-Language header. */
export function m(en: string, ar: string) {
  return lang() === "ar" ? ar : en;
}

export function getToken(): { token: string; userId: string } | null {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY) || "null");
  } catch {
    return null;
  }
}
export function setToken(v: { token: string; userId: string } | null) {
  if (v) window.localStorage.setItem(SESSION_KEY, JSON.stringify(v));
  else window.localStorage.removeItem(SESSION_KEY);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Transient failure rate for GET requests (realistic flaky network). Set to 0 to disable. */
const TRANSIENT_FAILURE_RATE = 0.03;

/**
 * Wraps a handler as if it were a network request: 300-700 ms latency,
 * deep-cloned JSON response, occasional 503 on reads.
 */
export async function request<T>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, handler: () => T): Promise<T> {
  const started = performance.now();
  await sleep(300 + Math.random() * 400);
  if (method === "GET" && Math.random() < TRANSIENT_FAILURE_RATE) {
    if (process.env.NODE_ENV !== "production") console.debug(`[api] ${method} ${API_BASE}${path} → 503`);
    throw new ApiError(503, "SERVICE_UNAVAILABLE", m("The server is temporarily unavailable. Please retry.", "الخادم غير متاح مؤقتًا. يرجى إعادة المحاولة."));
  }
  try {
    const result = handler();
    if (process.env.NODE_ENV !== "production")
      console.debug(`[api] ${method} ${API_BASE}${path} → 200 (${Math.round(performance.now() - started)} ms)`);
    return JSON.parse(JSON.stringify(result ?? null)) as T;
  } catch (e) {
    if (e instanceof ApiError && process.env.NODE_ENV !== "production")
      console.debug(`[api] ${method} ${API_BASE}${path} → ${e.status} ${e.code}`);
    throw e;
  }
}
