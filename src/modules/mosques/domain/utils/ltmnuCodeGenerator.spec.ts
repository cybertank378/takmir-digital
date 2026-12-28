import { describe, expect, it } from "vitest";
import { WorshipPlaceType } from "@/libs/enums";
import {
  computeNextLtmnuSequence,
  DEFAULT_LTMNU_TIER,
  extractLtmnuSequenceNumber,
  formatLtmnuRegistrationCode,
  LTMNU_TIER_BADGE_LABELS,
  LTMNU_TIER_LABELS,
  parseLtmnuRegistrationTier,
  upgradeLtmnuRegistrationTier,
} from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

describe("ltmnuCodeGenerator", () => {
  it("exports default tier T1 and complete tier labels & badge labels", () => {
    expect(DEFAULT_LTMNU_TIER).toBe("T1");
    expect(LTMNU_TIER_LABELS).toEqual({
      T1: "Terverifikasi",
      T2: "Terpublikasi + QR LTMNU",
      T3: "Terpasang Papanisasi",
    });
    expect(LTMNU_TIER_BADGE_LABELS).toEqual({
      T1: "T1 · Terverifikasi",
      T2: "T2 · Terpublikasi + QR LTMNU",
      T3: "T3 · Terpasang Papanisasi",
    });
  });

  it("uses default tier T1 when tier is omitted for Masjid", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367103",
        subDistrictCode: "3671031002",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-T1 367103100200001");
  });

  it("formats Masjid with explicit tier T1 (Terverifikasi)", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        tier: "T1",
        districtCode: "367106",
        subDistrictCode: "3671061007",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-T1 367106100700001");
  });

  it("formats Musholla with tier T2 (Terpublikasi + QR LTMNU)", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MUSHOLLA,
        tier: "T2",
        districtCode: "367103",
        subDistrictCode: "3671031002",
        sequence: 12,
      }),
    ).toBe("LTMNU-MU-T2 367103100200012");
  });

  it("formats Masjid with tier T3 (Terpasang Papanisasi)", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        tier: "T3",
        districtCode: "367106",
        subDistrictCode: "3671061007",
        sequence: 1,
      }),
    ).toBe("LTMNU-MA-T3 367106100700001");
  });

  it("handles short city/district/subDistrict codes, district6 fallback, and clamps sequence >= 1", () => {
    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        tier: "T2",
        cityCode: "3671",
        districtCode: "06",
        subDistrictCode: "1007",
        sequence: 7,
      }),
    ).toBe("LTMNU-MA-T2 367106100700007");

    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MASJID,
        districtCode: "367101",
        sequence: 10542,
      }),
    ).toBe("LTMNU-MA-T1 36710110542");

    expect(
      formatLtmnuRegistrationCode({
        type: WorshipPlaceType.MUSHOLLA,
        cityCode: "3671",
        districtCode: "03",
        sequence: 0,
      }),
    ).toBe("LTMNU-MU-T1 36710300001");
  });

  it("parses tier from new, legacy, and invalid registration codes", () => {
    expect(parseLtmnuRegistrationTier("LTMNU-MA-T1 367106100700001")).toBe("T1");
    expect(parseLtmnuRegistrationTier("LTMNU-MU-T2 367103100200012")).toBe("T2");
    expect(parseLtmnuRegistrationTier("LTMNU-MA-T3 367106100700001")).toBe("T3");
    expect(parseLtmnuRegistrationTier("LTMNU-MA-367106100700001")).toBe("T1");
    expect(parseLtmnuRegistrationTier("UNKNOWN-CODE")).toBe("T1");
  });

  it("upgrades tier safely without downgrading and supports legacy/unknown formats", () => {
    expect(upgradeLtmnuRegistrationTier("LTMNU-MA-T1 367106100700001", "T2")).toBe(
      "LTMNU-MA-T2 367106100700001",
    );
    expect(upgradeLtmnuRegistrationTier("LTMNU-MA-T2 367106100700001", "T3")).toBe(
      "LTMNU-MA-T3 367106100700001",
    );
    expect(upgradeLtmnuRegistrationTier("LTMNU-MA-T3 367106100700001", "T2")).toBe(
      "LTMNU-MA-T3 367106100700001",
    );
    expect(upgradeLtmnuRegistrationTier("LTMNU-MA-367106100700001", "T3")).toBe(
      "LTMNU-MA-T3 367106100700001",
    );
    expect(upgradeLtmnuRegistrationTier("  CUSTOM-001  ", "T2")).toBe("CUSTOM-001");
    expect(parseLtmnuRegistrationTier(null)).toBe("T1");
    expect(parseLtmnuRegistrationTier(undefined)).toBe("T1");
    expect(upgradeLtmnuRegistrationTier(null, "T2")).toBe("");
  });

  it("extracts trailing 5-digit sequence number from valid ltmnuCode formats", () => {
    expect(extractLtmnuSequenceNumber("LTMNU-MA-T1 367106100700001")).toBe(1);
    expect(extractLtmnuSequenceNumber("LTMNU-MU-T2 367103100200042")).toBe(42);
    expect(extractLtmnuSequenceNumber("LTMNU-MA-367106100700123")).toBe(123);
    expect(extractLtmnuSequenceNumber("INVALID")).toBe(0);
    expect(extractLtmnuSequenceNumber(null)).toBe(0);
  });

  it("computes next sequence as MAX + 1 without gaps from issued codes", () => {
    expect(computeNextLtmnuSequence([])).toBe(1);
    expect(computeNextLtmnuSequence([null, undefined, "INVALID"])).toBe(1);
    expect(
      computeNextLtmnuSequence([
        "LTMNU-MA-T1 367106100700001",
        "LTMNU-MU-T1 367103100200004",
        "LTMNU-MA-T2 367106100700002",
        null,
      ]),
    ).toBe(5);
  });
});
