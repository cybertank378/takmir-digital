import { BaseValueObject } from "@/core/base/BaseValueObject";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";

const PHONE_REGEX = /^(\+62|62|0)8[1-9][0-9]{6,11}$/;

export class PhoneNumber extends BaseValueObject<string> {
  private constructor(value: string) {
    super(value);
  }

  static create(rawPhone: string): Result<PhoneNumber, ValidationError> {
    const cleaned = rawPhone.replace(/[\s()-]/g, "").trim();
    if (!PHONE_REGEX.test(cleaned)) {
      return err(
        new ValidationError("Nomor HP/WhatsApp tidak valid", {
          phone: ["Gunakan nomor HP/WA Indonesia yang valid (contoh: 081234567890)"],
        }),
      );
    }

    const normalized = cleaned.startsWith("+62")
      ? `0${cleaned.slice(3)}`
      : cleaned.startsWith("62")
        ? `0${cleaned.slice(2)}`
        : cleaned;

    return ok(new PhoneNumber(normalized));
  }
}
