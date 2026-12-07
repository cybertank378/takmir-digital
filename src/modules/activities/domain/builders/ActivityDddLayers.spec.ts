import { describe, expect, it, vi } from "vitest";
import { ActivityService } from "@/modules/activities/application/services/ActivityService";
import { buildActivityQuery } from "@/modules/activities/domain/builders/ActivityQueryBuilder";
import { toActivityAnswerDTO } from "@/modules/activities/domain/mappers/ActivityMapper";
import { authorizeActivityAccess } from "@/modules/activities/domain/policies/ActivityAuthorizationPolicy";
import type { AuthenticatedActor } from "@/security/Permissions";

describe("Activities DDD Layers", () => {
  it("covers query builder, mapper, authorization policy, and service delegation", async () => {
    expect(buildActivityQuery(" m-1 ", "A")).toEqual({
      mosqueId: "m-1",
      sectionCode: "A",
    });

    const now = new Date();
    expect(
      toActivityAnswerDTO({
        questionCode: "A1",
        sectionCode: "A",
        answer: true,
        notes: null,
        updatedAt: now,
      }),
    ).toEqual({
      questionCode: "A1",
      sectionCode: "A",
      answer: true,
      notes: null,
      updatedAt: now,
    });

    const pengurus: AuthenticatedActor = {
      userId: "u-1",
      role: "PENGURUS_MASJID",
      mosqueId: "m-1",
      sessionVersion: 1,
      name: "P",
      email: "p@m.id",
    };
    expect(authorizeActivityAccess(pengurus, "m-1").ok).toBe(true);
    expect(authorizeActivityAccess(pengurus, "m-2").ok).toBe(false);

    const getUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const saveUc = { execute: vi.fn().mockResolvedValue({ ok: true }) };
    const service = new ActivityService(getUc as never, saveUc as never);
    await service.getAssessment(pengurus, "m-1");
    await service.saveSection(
      pengurus,
      { mosqueId: "m-1", sectionCode: "A", answers: [] },
      { ipAddress: null, userAgent: null },
    );

    expect(getUc.execute).toHaveBeenCalledOnce();
    expect(saveUc.execute).toHaveBeenCalledOnce();
  });
});
