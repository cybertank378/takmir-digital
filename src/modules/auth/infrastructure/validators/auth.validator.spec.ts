import { describe, expect, it } from "vitest";
import { loginSchema } from "@/modules/auth/infrastructure/validators/auth.validator";

describe("auth.validator — loginSchema password policy", () => {
  it("accepts a 6-character password containing uppercase, digit, and special character", () => {
    const result = loginSchema.safeParse({
      identifier: "takmir@masjid.or.id",
      password: "Abcd1!",
    });

    expect(result.success).toBe(true);
  });

  it("rejects password shorter than 6 characters", () => {
    const result = loginSchema.safeParse({
      identifier: "takmir@masjid.or.id",
      password: "Ab1!x",
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.password?.[0]).toContain("6 karakter");
    }
  });

  it("rejects password without uppercase, digit, or special character", () => {
    const noUpper = loginSchema.safeParse({
      identifier: "takmir_01",
      password: "abcd1!",
    });
    const noDigit = loginSchema.safeParse({
      identifier: "takmir_01",
      password: "Abcde!",
    });
    const noSpecial = loginSchema.safeParse({
      identifier: "takmir_01",
      password: "Abcde1",
    });

    expect(noUpper.success).toBe(false);
    expect(noDigit.success).toBe(false);
    expect(noSpecial.success).toBe(false);
  });
});
