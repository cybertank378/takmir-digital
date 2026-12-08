import { describe, expect, it } from "vitest";
import { WorshipPlaceType } from "@/libs/enums";
import { formatLtmnuRegistrationCode } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

describe("formatLtmnuRegistrationCode", () => {
  it("formats Masjid registration code as LTMNU-MA-<kotaKecKel><seq5>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367103",
        subDistrictCode: "3671031002",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-367103100200001");
  });

  it("formats Musholla registration code as LTMNU-MU-<kotaKecKel><seq5>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MUSHOLLA,
        districtCode: "367103",
        subDistrictCode: "3671031002",
        sequence: 12,
      }),
    ).toBe("LTMNU-MU-367103100200012");
  });

  it("falls back to district6 when subDistrictCode is omitted and preserves 5-digit sequences", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367101",
        sequence: 10542,
      }),
    ).toBe("LTMNU-MA-36710110542");
  });
});
