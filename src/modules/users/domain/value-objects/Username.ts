import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

const USERNAME_REGEX = /^[a-zA-Z0-9._-]{4,30}$/;

export class Username extends BaseValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(rawUsername: string): Result<Username, ValidationError> {
    const normalized = rawUsername.trim().toLowerCase();
    if (!USERNAME_REGEX.test(normalized)) {
      return err(
        new ValidationError("Username tidak valid", {
          username: [
            "Username harus 4–30 karakter dan hanya boleh huruf, angka, titik, underscore, atau tanda hubung",
          ],
        }),
      );
    }

    return ok(new Username(normalized));
  }
}
