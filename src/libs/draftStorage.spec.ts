import { describe, expect, it } from "vitest";
import { buildDraftKey, getDraft, sanitizeDraftValue, setDraft } from "@/libs/draftStorage";

describe("draftStorage", () => {
  it("builds unique draft keys scoped by userId, mosqueId, and formKey", () => {
    expect(buildDraftKey("user-1", "mosque-9", "mosque-profile-step-1")).toBe(
      "draft:user-1:mosque-9:mosque-profile-step-1",
    );
    expect(buildDraftKey("user-2", null, "account-profile")).toBe(
      "draft:user-2:none:account-profile",
    );
  });

  it("strips sensitive password, token, secret, and otp fields recursively", () => {
    const cleaned = sanitizeDraftValue({
      name: "Masjid Al-Falah",
      password: "SecretPassword123!",
      confirmPassword: "SecretPassword123!",
      otpCode: "123456",
      resetToken: "tok-abc",
      nested: {
        apiSecret: "xyz",
        phone: "08123456789",
      },
    });

    expect(cleaned).toEqual({
      name: "Masjid Al-Falah",
      nested: {
        phone: "08123456789",
      },
    });
  });

  it("converts File/Blob values into safe serializable metadata", () => {
    const blob = new Blob(["hello"], { type: "image/png" });
    const cleaned = sanitizeDraftValue({
      title: "Foto",
      attachment: blob,
    });

    expect(cleaned).toEqual({
      title: "Foto",
      attachment: {
        name: "blob",
        size: 5,
        type: "image/png",
      },
    });
  });

  it("degrades gracefully when indexedDB is unavailable", async () => {
    await expect(setDraft("draft:u:m:f", { a: 1 })).resolves.toBeNull();
    await expect(getDraft("draft:u:m:f")).resolves.toBeNull();
  });
});
