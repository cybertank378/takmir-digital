import type { ZodError } from "zod";
import { type FieldErrors, ValidationError } from "@/core/errors/ValidationError";

export function handleZodError(
  error: ZodError,
  message = "Data yang dikirimkan tidak valid",
): ValidationError {
  const mutableFieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const fieldKey = issue.path.length > 0 ? issue.path.join(".") : "_root";
    const existing = mutableFieldErrors[fieldKey];
    if (existing) {
      existing.push(issue.message);
    } else {
      mutableFieldErrors[fieldKey] = [issue.message];
    }
  }

  const fieldErrors: FieldErrors = mutableFieldErrors;
  return new ValidationError(message, fieldErrors);
}
