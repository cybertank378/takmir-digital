import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";

const { mockGetAuthenticatedActor } = vi.hoisted(() => ({
  mockGetAuthenticatedActor: vi.fn(),
}));

vi.mock("@/security/AuthContext", () => ({
  getAuthenticatedActor: mockGetAuthenticatedActor,
}));

import {
  createPublicationController,
  resolvePublicationActor,
} from "@/app/api/publications/_factory";

describe("publications/_factory security & actor resolution", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns null and HTTP 401 when session is missing even if spoofed x-user-id/x-user-role headers are sent", async () => {
    mockGetAuthenticatedActor.mockResolvedValueOnce(null);

    const request = new NextRequest("http://localhost:3005/api/publications", {
      method: "GET",
      headers: {
        "x-user-id": "attacker-id",
        "x-user-role": UserRole.SUPER_ADMIN,
      },
    });

    const resolved = await resolvePublicationActor(request);
    expect(resolved).toBeNull();

    mockGetAuthenticatedActor.mockResolvedValueOnce(null);
    const controller = createPublicationController();
    const response = await controller.list(request);

    expect(response.status).toBe(401);
    const json = (await response.json()) as { ok: boolean; code: string };
    expect(json.ok).toBe(false);
    expect(json.code).toBe("UNAUTHORIZED");
  });

  it("resolves actor strictly from getAuthenticatedActor and ignores spoofed headers", async () => {
    mockGetAuthenticatedActor.mockResolvedValueOnce({
      userId: "admin-1",
      role: UserRole.ADMIN_LTMNU,
      mosqueId: null,
      districtCode: "367106",
      sessionVersion: 1,
      name: "Admin Ciledug",
      email: "admin@ltmnu.or.id",
    });

    const request = new NextRequest("http://localhost:3005/api/publications", {
      method: "GET",
      headers: {
        "x-user-id": "spoofed-super-admin",
        "x-user-role": UserRole.SUPER_ADMIN,
      },
    });

    const resolved = await resolvePublicationActor(request);
    expect(resolved).toEqual({
      userId: "admin-1",
      role: UserRole.ADMIN_LTMNU,
      districtCode: "367106",
    });
  });

  it("uses injected resolveActor resolver in createPublicationController when provided", async () => {
    const customResolver = vi.fn(async () => null);
    const controller = createPublicationController(customResolver);
    const request = new NextRequest("http://localhost:3005/api/publications", {
      method: "GET",
    });

    const response = await controller.list(request);

    expect(customResolver).toHaveBeenCalledTimes(1);
    expect(mockGetAuthenticatedActor).not.toHaveBeenCalled();
    expect(response.status).toBe(401);
  });
});
