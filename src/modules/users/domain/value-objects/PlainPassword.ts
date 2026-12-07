import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

const MIN_PASSWORD_LENGTH = 12;
const MAX_PASSWORD_LENGTH = 128;

export class PlainPassword extends BaseValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(
    rawPassword: string,
    fieldName = "password",
  ): Result<PlainPassword, ValidationError> {
    if (rawPassword.length < MIN_PASSWORD_LENGTH) {
      return err(
        new ValidationError("Password terlalu pendek", {
          [fieldName]: [
            `Password minimal ${MIN_PASSWORD_LENGTH} karakter sesuai kebijakan keamanan`,
          ],
        }),
      );
    }

    if (rawPassword.length > MAX_PASSWORD_LENGTH) {
      return err(
        new ValidationError("Password terlalu panjang", {
          [fieldName]: [`Password maksimal ${MAX_PASSWORD_LENGTH} karakter`],
        }),
      );
    }

    return ok(new PlainPassword(rawPassword));
  }
}
