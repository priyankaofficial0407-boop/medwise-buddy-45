/**
 * Error tracking (Sentry) — initialised once on the client.
 * The DSN comes from the VITE_SENTRY_DSN environment variable; when it is
 * absent every helper below becomes a no-op so local dev stays quiet.
 */
import * as Sentry from "@sentry/react";

const DSN = import.meta.env["VITE_SENTRY_DSN"] as string | undefined;

let started = false;

/** Strip anything that could carry credentials or prescription content. */
const SENSITIVE_KEYS = /pass|secret|token|otp|prescription|image|file|dob|phone|address/i;

function scrub(context: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(context)) {
    if (SENSITIVE_KEYS.test(key)) continue;
    if (typeof value === "string" && value.length > 300) continue;
    out[key] = value;
  }
  return out;
}

export function initErrorTracking() {
  if (started || !DSN || typeof window === "undefined") return;
  started = true;
  Sentry.init({
    dsn: DSN,
    environment: import.meta.env.MODE,
    tracesSampleRate: 0.1,
    sendDefaultPii: false,
    beforeSend(event) {
      // Never ship form values or request bodies.
      if (event.request) delete event.request.data;
      return event;
    },
  });
}

export function identifyUser(userId: string | null) {
  if (!started) return;
  Sentry.setUser(userId ? { id: userId } : null);
}

/** Report a caught error with safe, non-sensitive context. */
export function captureError(error: unknown, context: Record<string, unknown> = {}) {
  const safe = scrub({
    page: typeof window === "undefined" ? undefined : window.location.pathname,
    ...context,
  });
  if (!started) {
    if (import.meta.env.DEV) console.error("[captureError]", error, safe);
    return;
  }
  Sentry.captureException(error instanceof Error ? error : new Error(String(error)), {
    extra: safe,
  });
}
