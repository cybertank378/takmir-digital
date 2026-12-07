import { DomainError } from "@/core/errors/DomainError";

export type FieldErrors = Readonly<Record<string, readonly string[]>>;

export class ValidationError extends DomainError {
  readonly fieldErrors: FieldErrors;

  constructor(message = "Input tidak valid", fieldErrors: FieldErrors = {}) {
    super("VALIDATION_ERROR", message, 400, { fieldErrors });
    this.fieldErrors = fieldErrors;
  }
}
