const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;

export function isValidEmail(value: string) {
  const v = value.trim();
  if (!v || v.length > 254) return false;
  if (v.includes("..")) return false;
  return EMAIL_RE.test(v);
}

export const EMAIL_ERROR = "Please enter a valid email address";

export type PasswordStrength = "weak" | "medium" | "strong";

export function passwordChecks(pw: string) {
  return {
    length: pw.length >= 8,
    number: /\d/.test(pw),
    letter: /[A-Za-z]/.test(pw),
    symbolOrLong: /[^A-Za-z0-9]/.test(pw) || pw.length >= 12,
  };
}

export function isValidPassword(pw: string) {
  const c = passwordChecks(pw);
  return c.length && c.number;
}

export function passwordStrength(pw: string): PasswordStrength {
  const c = passwordChecks(pw);
  const score = [c.length, c.number, c.letter, c.symbolOrLong].filter(Boolean).length;
  if (!c.length || score <= 2) return "weak";
  if (score === 3) return "medium";
  return "strong";
}
