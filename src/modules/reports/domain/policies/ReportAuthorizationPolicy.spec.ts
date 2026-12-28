import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/core/errors/DomainError";
import { ReportAuthorizationPolicy } from "@/modules/reports/domain/policies/ReportAuthorizationPolicy";

describe("ReportAuthorizationPolicy district scoping", () => {
  it("blocks ADMIN_LTMNU without districtCode and allows with districtCode", () => {
    const unassigned = ReportAuthorizationPolicy.assertCanExport({
      userId: "u-1",
      role: "ADMIN_LTMNU",
      name: "Admin Unassigned",
      mosqueId: null,
      districtCode: null,
    });
    expect(unassigned).toBeInstanceOf(ForbiddenError);

    const assigned = ReportAuthorizationPolicy.assertCanExport({
      userId: "u-2",
      role: "ADMIN_LTMNU",
      name: "Admin Ciledug",
      mosqueId: null,
      districtCode: "367106",
    });
    expect(assigned).toBeNull();
  });

  it("forces ADMIN_LTMNU report filter to actor.districtCode", () => {
    const scoped = ReportAuthorizationPolicy.applyScopeFilter(
      {
        userId: "u-2",
        role: "ADMIN_LTMNU",
        name: "Admin Ciledug",
        mosqueId: null,
        districtCode: "367106",
      },
      {
        districtCode: "367101",
        districtName: "Cipondoh",
        type: "MASJID",
      },
    );

    expect(scoped).toEqual({
      districtCode: "367106",
      districtName: undefined,
      type: "MASJID",
    });
  });
});
