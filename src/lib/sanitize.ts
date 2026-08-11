/**
 * Input sanitisation helpers for free-text form fields.
 * These strip control characters and HTML angle brackets so user text can
 * never be interpreted as markup, and keep values within sane lengths.
 */

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001F\u007F]/g;

/** Basic single-line text sanitiser for names, search terms, profile fields. */
export function sanitizeText(value: string, maxLength = 200): string {
  return value
    .replace(CONTROL_CHARS, " ")
    .replace(/[<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/** Multi-line sanitiser (chat messages, notes) — keeps newlines. */
export function sanitizeMultiline(value: string, maxLength = 2000): string {
  return (
    value
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[<>]/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim()
      .slice(0, maxLength)
  );
}

/**
 * Escapes PostgREST `ilike` wildcards so a search term can't broaden or
 * break the generated filter expression.
 */
export function sanitizeSearchTerm(value: string, maxLength = 80): string {
  return sanitizeText(value, maxLength).replace(/[%_,().*\\]/g, "");
}

export function sanitizePhone(value: string): string {
  return value
    .replace(/[^\d+\-\s()]/g, "")
    .trim()
    .slice(0, 20);
}
