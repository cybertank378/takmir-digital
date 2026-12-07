import { describe, expect, it } from "vitest";
import { WorshipPlaceType } from "@/libs/enums";
import { formatLtmnuRegistrationCode } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

describe("formatLtmnuRegistrationCode", () => {
  it("formats Masjid registration code as LTMNU-MA-<kotaKecKel>-<seq4>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367106",
        subDistrictCode: "3671061007",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-3671061007-0001");
  });

  it("formats Musholla registration code as LTMNU-MU-<kotaKecKel>-<seq4>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MUSHOLLA,
        districtCode: "367106",
        subDistrictCode: "3671061007",
        sequence: 12,
      }),
    ).toBe("LTMNU-MU-3671061007-0012");
  });

  it("falls back to district6 when subDistrictCode is omitted and preserves sequences > 9999", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367101",
        sequence: 10542,
      }),
    ).toBe("LTMNU-MA-367101-10542");
  });
});
