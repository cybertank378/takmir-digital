import { SignJWT } from "jose";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";
import { resolveNotificationActor } from "@/modules/notifications/infrastructure/http/resolveNotificationActor";

const { mockCookieGet, mockGetAuthenticatedActor } = vi.hoisted(() => ({
  mockCookieGet: vi.fn(),
  mockGetAuthenticatedActor: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: mockCookieGet,
  })),
}));

vi.mock("@/security/AuthContext", () => ({
  getAuthenticatedActor: mockGetAuthenticatedActor,
}));

async function createSignedToken(
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const key = new TextEncoder().encode(secret);
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);
}

describe("resolveNotificationActor", () => {
  const testSecret = "replace-with-secure-random-session-secret-32-chars";

  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubEnv("SESSION_SECRET", testSecret);
    mockCookieGet.mockReturnValue(undefined);
    mockGetAuthenticatedActor.mockResolvedValue(null);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("mengekstrak userId dan role dari cookie takmir_session JWT yang valid", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        userId: "11111111-1111-4111-8111-111111111111",
        role: UserRole.PENGURUS_MASJID,
      },
      testSecret,
    );
    mockCookieGet.mockImplementation((name: string) =>
      name === "takmir_session" ? { value: token } : undefined,
    );
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "11111111-1111-4111-8111-111111111111",
        role: UserRole.PENGURUS_MASJID,
      });
    }
  });

  it("mengekstrak userId dan role dari cookie session JWT yang ditandatangani dengan SESSION_SECRET", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        userId: "22222222-2222-4222-8222-222222222222",
        role: UserRole.ADMIN_LTMNU,
      },
      testSecret,
    );
    mockCookieGet.mockImplementation((name: string) =>
      name === "session" ? { value: token } : undefined,
    );
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "22222222-2222-4222-8222-222222222222",
        role: UserRole.ADMIN_LTMNU,
      });
    }
  });

  it("mendukung fallback cookie auth_token serta klaim payload id", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        id: "44444444-4444-4444-8444-444444444444",
        role: UserRole.SUPER_ADMIN,
      },
      testSecret,
    );
    mockCookieGet.mockImplementation((name: string) =>
      name === "auth_token" ? { value: token } : undefined,
    );
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "44444444-4444-4444-8444-444444444444",
        role: UserRole.SUPER_ADMIN,
      });
    }
  });

  it("menggunakan header x-authenticated-actor ketika tersedia", async () => {
    // Arrange
    const request = new NextRequest("http://localhost:3001/api/notifications", {
      headers: {
        "x-authenticated-actor": JSON.stringify({
          userId: "55555555-5555-4555-8555-555555555555",
          role: UserRole.SUPER_ADMIN,
          mosqueId: null,
          sessionVersion: 1,
          name: "Super Admin",
          email: "admin@ltmnu.or.id",
        }),
      },
    });

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "55555555-5555-4555-8555-555555555555",
        role: UserRole.SUPER_ADMIN,
      });
    }
  });

  it("menggunakan fallback getAuthenticatedActor() ketika header dan cookie token tidak ada", async () => {
    // Arrange
    mockGetAuthenticatedActor.mockResolvedValue({
      userId: "66666666-6666-4666-8666-666666666666",
      role: UserRole.ADMIN_LTMNU,
    });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "66666666-6666-4666-8666-666666666666",
        role: UserRole.ADMIN_LTMNU,
      });
    }
  });

  it("menggunakan header Authorization Bearer dan klaim sub ketika cookie tidak tersedia", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        sub: "33333333-3333-4333-8333-333333333333",
        role: UserRole.PENGURUS_MASJID,
      },
      testSecret,
    );
    const request = new NextRequest("http://localhost:3001/api/notifications", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "33333333-3333-4333-8333-333333333333",
        role: UserRole.PENGURUS_MASJID,
      });
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat token tidak ditemukan", async () => {
    // Arrange
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      const body = await result.response.json();
      expect(body.error.code).toBe("UNAUTHORIZED");
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat SESSION_SECRET kosong atau kurang dari 32 karakter", async () => {
    // Arrange
    vi.stubEnv("SESSION_SECRET", "short-secret");
    mockCookieGet.mockReturnValue({ value: "some.jwt.token" });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      const body = await result.response.json();
      expect(body.error.message).toContain("SESSION_SECRET");
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat role pada payload JWT tidak valid", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        userId: "22222222-2222-4222-8222-222222222222",
        role: "ROLE_TIDAK_DIKENAL",
      },
      testSecret,
    );
    mockCookieGet.mockReturnValue({ value: token });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat token ditandatangani dengan secret yang salah", async () => {
    // Arrange
    const token = await createSignedToken(
      {
        userId: "22222222-2222-4222-8222-222222222222",
        role: UserRole.SUPER_ADMIN,
      },
      "wrong-secret-key-that-is-also-32-chars-long!!",
    );
    mockCookieGet.mockReturnValue({ value: token });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    // Act
    const result = await resolveNotificationActor(request);

    // Assert
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });
});
