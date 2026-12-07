import { describe, expect, it } from "vitest";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";

describe("AuthTokenEntity", () => {
  const createdAt = new Date("2026-12-06T10:00:00Z");
  const expiresAt = new Date("2026-12-06T10:15:00Z");

  it("checks expiry and consumption state", () => {
    // Arrange
    const token = AuthTokenEntity.reconstitute("tok-1", {
      userId: "u-1",
      type: "EMAIL_VERIFICATION",
      tokenHash: "sha256-hash",
      expiresAt,
      attempts: 0,
      lockUntil: null,
      consumedAt: null,
      createdAt,
    });

    // Act & Assert
    expect(token.userId).toBe("u-1");
    expect(token.type).toBe("EMAIL_VERIFICATION");
    expect(token.expiresAt).toEqual(expiresAt);
    expect(token.createdAt).toEqual(createdAt);
    expect(token.isExpired(new Date("2026-12-06T10:10:00Z"))).toBe(false);
    expect(token.isExpired(new Date("2026-12-06T10:16:00Z"))).toBe(true);

    const consumed = token.consume(new Date("2026-12-06T10:05:00Z"));
    expect(consumed.isConsumed()).toBe(true);
  });

  it("locks token for 15 minutes on the 5th failed attempt", () => {
    // Arrange
    let token = AuthTokenEntity.reconstitute("tok-2", {
      userId: "u-1",
      type: "PASSWORD_RESET",
      tokenHash: "sha256-hash",
      expiresAt,
      attempts: 0,
      lockUntil: null,
      consumedAt: null,
      createdAt,
    });
    const attemptTime = new Date("2026-12-06T10:02:00Z");

    // Act
    for (let i = 0; i < 4; i += 1) {
      token = token.recordFailedAttempt(attemptTime);
    }
    expect(token.isLocked(attemptTime)).toBe(false);

    token = token.recordFailedAttempt(attemptTime);

    // Assert
    expect(token.attempts).toBe(5);
    expect(token.isLocked(new Date("2026-12-06T10:10:00Z"))).toBe(true);
    expect(token.isLocked(new Date("2026-12-06T10:18:00Z"))).toBe(false);
  });
});
