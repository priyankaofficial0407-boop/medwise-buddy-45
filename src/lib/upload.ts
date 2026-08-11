/** Prescription upload validation: image/PDF only, max 5 MB. */

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ALLOWED_UPLOAD_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "application/pdf",
] as const;

const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".pdf"];

export type UploadValidation = { ok: true } | { ok: false; error: string };

export function validatePrescriptionFile(file: File): UploadValidation {
  const name = file.name.toLowerCase();
  const typeOk = (ALLOWED_UPLOAD_TYPES as readonly string[]).includes(file.type);
  const extOk = ALLOWED_EXTENSIONS.some((ext) => name.endsWith(ext));

  if (!typeOk && !extOk) {
    return { ok: false, error: "Unsupported file type. Please upload a JPG, PNG or PDF." };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return { ok: false, error: `That file is ${mb} MB. Please upload a file under 5 MB.` };
  }
  if (file.size === 0) {
    return { ok: false, error: "That file looks empty. Please choose another one." };
  }
  return { ok: true };
}
