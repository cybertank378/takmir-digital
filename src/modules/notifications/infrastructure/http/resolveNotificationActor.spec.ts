import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";
import { resolveNotificationActor } from "@/modules/notifications/infrastructure/http/resolveNotificationActor";

const { mockGetAuthenticatedActor } = vi.hoisted(() => ({
  mockGetAuthenticatedActor: vi.fn(),
}));

vi.mock("@/security/AuthContext", () => ({
  getAuthenticatedActor: mockGetAuthenticatedActor,
}));

describe("resolveNotificationActor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetAuthenticatedActor.mockResolvedValue(null);
  });

  it("mengembalikan actor saat getAuthenticatedActor() memvalidasi sesi aktif dari DB", async () => {
    mockGetAuthenticatedActor.mockResolvedValue({
      userId: "66666666-6666-4666-8666-666666666666",
      role: UserRole.ADMIN_LTMNU,
      mosqueId: null,
      sessionVersion: 2,
      name: "Admin LTMNU",
      email: "admin@ltmnu.or.id",
    });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    const result = await resolveNotificationActor(request);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.actor).toEqual({
        userId: "66666666-6666-4666-8666-666666666666",
        role: UserRole.ADMIN_LTMNU,
      });
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat sesi tidak valid / sudah logout / ditendang", async () => {
    const request = new NextRequest("http://localhost:3001/api/notifications", {
      headers: {
        // Header spoofable harus diabaikan ketika getAuthenticatedActor() null
        "x-authenticated-actor": JSON.stringify({
          userId: "55555555-5555-4555-8555-555555555555",
          role: UserRole.SUPER_ADMIN,
        }),
        Authorization: "Bearer fake.jwt.token",
      },
    });

    const result = await resolveNotificationActor(request);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
      const body = await result.response.json();
      expect(body.error.code).toBe("UNAUTHORIZED");
    }
  });

  it("mengembalikan HTTP 401 UNAUTHORIZED saat role dari sesi tidak valid", async () => {
    mockGetAuthenticatedActor.mockResolvedValue({
      userId: "22222222-2222-4222-8222-222222222222",
      role: "ROLE_TIDAK_DIKENAL",
    });
    const request = new NextRequest("http://localhost:3001/api/notifications");

    const result = await resolveNotificationActor(request);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.response.status).toBe(401);
    }
  });
});
