/**
 * Product analytics (PostHog). The project key is read from the
 * VITE_POSTHOG_KEY environment variable — never hardcoded. Without a key
 * every call is a no-op.
 */
import posthog from "posthog-js";

const KEY = import.meta.env["VITE_POSTHOG_KEY"] as string | undefined;
const HOST =
  (import.meta.env["VITE_POSTHOG_HOST"] as string | undefined) ?? "https://eu.i.posthog.com";

let started = false;

export type AnalyticsEvent =
  | "signup_completed"
  | "medicine_searched"
  | "price_comparison_viewed"
  | "generic_alternative_clicked"
  | "chatbot_message_sent"
  | "reminder_created"
  | "prescription_uploaded"
  | "pharmacy_link_opened";

export function initAnalytics() {
  if (started || !KEY || typeof window === "undefined") return;
  started = true;
  posthog.init(KEY, {
    api_host: HOST,
    capture_pageview: true,
    person_profiles: "identified_only",
  });
}

export function identifyAnalyticsUser(userId: string | null) {
  if (!started) return;
  if (userId) posthog.identify(userId);
  else posthog.reset();
}

export function track(event: AnalyticsEvent, properties: Record<string, unknown> = {}) {
  if (!started) {
    if (import.meta.env.DEV) console.debug("[analytics]", event, properties);
    return;
  }
  posthog.capture(event, properties);
}
