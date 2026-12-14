import { describe, expect, it } from "vitest";
import { Email } from "@/modules/users/domain/value-objects/Email";
import { PhoneNumber } from "@/modules/users/domain/value-objects/PhoneNumber";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import { Username } from "@/modules/users/domain/value-objects/Username";

describe("Users Domain Value Objects", () => {
  it("normalizes valid Email and rejects invalid or overly long Email", () => {
    // Act
    const valid = Email.create("  Takmir.Agung@LTMNU.OR.ID ");
    const invalid = Email.create("bukan-email");
    const tooLong = Email.create(`${"a".repeat(250)}@ltmnu.or.id`);

    // Assert
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.value.value).toBe("takmir.agung@ltmnu.or.id");
    }
    expect(invalid.ok).toBe(false);
    expect(tooLong.ok).toBe(false);
  });

  it("validates Username length and allowed characters", () => {
    // Act
    const valid = Username.create("  Takmir_Jami.01 ");
    const tooShort = Username.create("abc");
    const badChars = Username.create("user@name!");

    // Assert
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.value.value).toBe("takmir_jami.01");
    }
    expect(tooShort.ok).toBe(false);
    expect(badChars.ok).toBe(false);
  });

  it("enforces 6 to 128 characters with uppercase, digit, and special character on PlainPassword", () => {
    // Act
    const valid = PlainPassword.create("Abcd1!");
    const validLong = PlainPassword.create("AmanahMasjid#2026");
    const tooShort = PlainPassword.create("Ab1!x");
    const noUppercase = PlainPassword.create("abcd1!");
    const noDigit = PlainPassword.create("Abcde!");
    const noSpecial = PlainPassword.create("Abcde1");
    const tooLong = PlainPassword.create(`A1!${"a".repeat(126)}`);

    // Assert
    expect(valid.ok).toBe(true);
    expect(validLong.ok).toBe(true);
    expect(tooShort.ok).toBe(false);
    expect(noUppercase.ok).toBe(false);
    expect(noDigit.ok).toBe(false);
    expect(noSpecial.ok).toBe(false);
    expect(tooLong.ok).toBe(false);
    if (!tooShort.ok) {
      expect(tooShort.error.fieldErrors.password?.[0]).toContain("6 karakter");
    }
    if (!noUppercase.ok) {
      expect(noUppercase.error.fieldErrors.password?.[0]).toContain("huruf besar");
    }
    if (!noDigit.ok) {
      expect(noDigit.error.fieldErrors.password?.[0]).toContain("angka");
    }
    if (!noSpecial.ok) {
      expect(noSpecial.error.fieldErrors.password?.[0]).toContain("karakter spesial");
    }
  });

  it("normalizes Indonesian PhoneNumber and rejects invalid format", () => {
    // Act
    const validLocal = PhoneNumber.create("0812-3456-7890");
    const validIntl = PhoneNumber.create("+62 812 3456 7890");
    const invalid = PhoneNumber.create("12345");

    // Assert
    expect(validLocal.ok).toBe(true);
    if (validLocal.ok) {
      expect(validLocal.value.value).toBe("081234567890");
    }
    expect(validIntl.ok).toBe(true);
    if (validIntl.ok) {
      expect(validIntl.value.value).toBe("081234567890");
    }
    expect(invalid.ok).toBe(false);
  });
});
