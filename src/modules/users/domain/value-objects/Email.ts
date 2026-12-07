import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export class Email extends BaseValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(rawEmail: string): Result<Email, ValidationError> {
    const normalized = rawEmail.trim().toLowerCase();
    if (!normalized || !EMAIL_REGEX.test(normalized)) {
      return err(
        new ValidationError("Format email tidak valid", {
          email: ["Masukkan alamat email yang valid"],
        }),
      );
    }

    if (normalized.length > 255) {
      return err(
        new ValidationError("Email terlalu panjang", {
          email: ["Email maksimal 255 karakter"],
        }),
      );
    }

    return ok(new Email(normalized));
  }
}
