import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

export const MIN_PASSWORD_LENGTH = 6;
export const MAX_PASSWORD_LENGTH = 128;
export const PASSWORD_UPPERCASE_REGEX = /[A-Z]/;
export const PASSWORD_DIGIT_REGEX = /[0-9]/;
export const PASSWORD_SPECIAL_CHAR_REGEX = /[^A-Za-z0-9]/;

export const PASSWORD_POLICY_HINT =
  "Minimal 6 karakter, 1 huruf besar, 1 angka, dan 1 karakter spesial";

export interface PasswordRuleEvaluation {
  readonly id: "length" | "uppercase" | "digit" | "special";
  readonly label: string;
  readonly valid: boolean;
}

export function evaluatePasswordRules(rawPassword: string): readonly PasswordRuleEvaluation[] {
  return [
    {
      id: "length",
      label: `Minimal ${MIN_PASSWORD_LENGTH} karakter`,
      valid: rawPassword.length >= MIN_PASSWORD_LENGTH,
    },
    {
      id: "uppercase",
      label: "Minimal 1 huruf besar (A-Z)",
      valid: PASSWORD_UPPERCASE_REGEX.test(rawPassword),
    },
    {
      id: "digit",
      label: "Minimal 1 angka (0-9)",
      valid: PASSWORD_DIGIT_REGEX.test(rawPassword),
    },
    {
      id: "special",
      label: "Minimal 1 karakter spesial (!@#$...)",
      valid: PASSWORD_SPECIAL_CHAR_REGEX.test(rawPassword),
    },
  ];
}

export function getPasswordValidationErrors(rawPassword: string, label = "Password"): string[] {
  const errors: string[] = [];

  if (rawPassword.length < MIN_PASSWORD_LENGTH) {
    errors.push(`${label} minimal ${MIN_PASSWORD_LENGTH} karakter`);
  }
  if (rawPassword.length > MAX_PASSWORD_LENGTH) {
    errors.push(`${label} maksimal ${MAX_PASSWORD_LENGTH} karakter`);
  }
  if (!PASSWORD_UPPERCASE_REGEX.test(rawPassword)) {
    errors.push(`${label} wajib mengandung minimal 1 huruf besar`);
  }
  if (!PASSWORD_DIGIT_REGEX.test(rawPassword)) {
    errors.push(`${label} wajib mengandung minimal 1 angka`);
  }
  if (!PASSWORD_SPECIAL_CHAR_REGEX.test(rawPassword)) {
    errors.push(`${label} wajib mengandung minimal 1 karakter spesial`);
  }

  return errors;
}

export class PlainPassword extends BaseValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(
    rawPassword: string,
    fieldName = "password",
  ): Result<PlainPassword, ValidationError> {
    const errors = getPasswordValidationErrors(rawPassword);

    if (errors.length > 0) {
      return err(
        new ValidationError("Password belum memenuhi kebijakan keamanan", {
          [fieldName]: errors,
        }),
      );
    }

    return ok(new PlainPassword(rawPassword));
  }
}
