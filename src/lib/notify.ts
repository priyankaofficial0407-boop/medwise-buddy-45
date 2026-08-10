import { toast } from "sonner";

const DURATION = 4000;

/** Consistent, user-friendly toasts (top-right, auto-dismiss after 4s). */
export const notify = {
  success: (message: string, description?: string) =>
    toast.success(message, { duration: DURATION, description }),
  error: (message: string, description?: string) =>
    toast.error(message, { duration: DURATION, description }),
  info: (message: string, description?: string) =>
    toast.info(message, { duration: DURATION, description }),
};

/**
 * Never surface raw Supabase/edge-function error codes to users.
 * Logs the real error and shows a friendly message instead.
 */
export function notifyError(error: unknown, fallback = "Something went wrong. Please try again.") {
  console.error(error);
  notify.error(fallback);
}
