import { describe, expect, it } from "vitest";
import { WorshipPlaceType } from "@/libs/enums";
import { formatLtmnuRegistrationCode } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

describe("formatLtmnuRegistrationCode", () => {
  it("formats Masjid registration code as LTMNU-MA-<district6>-<seq4>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367106",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-367106-0001");
  });

  it("formats Musholla registration code as LTMNU-MU-<district6>-<seq4>", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MUSHOLLA,
        districtCode: "367106",
        sequence: 12,
      }),
    ).toBe("LTMNU-MU-367106-0012");
  });

  it("handles sequences larger than 9999 without truncation", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367101",
        sequence: 10542,
      }),
    ).toBe("LTMNU-MA-367101-10542");
  });
});
