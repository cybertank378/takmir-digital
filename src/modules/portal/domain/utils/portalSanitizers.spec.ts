import { describe, expect, it } from "vitest";
import {
  isValidPublicCoordinate,
  sanitizeCsvCell,
  toPublicMapPointDTO,
  toPublicMosqueDTO,
} from "@/modules/portal/domain/utils/portalSanitizers";

describe("portalSanitizers", () => {
  it("validates public coordinates and rejects null, NaN, (0,0), and out-of-range values", () => {
    expect(isValidPublicCoordinate(-6.1783, 106.6319)).toBe(true);
    expect(isValidPublicCoordinate(null, 106.63)).toBe(false);
    expect(isValidPublicCoordinate(-6.17, undefined)).toBe(false);
    expect(isValidPublicCoordinate(Number.NaN, 106.63)).toBe(false);
    expect(isValidPublicCoordinate(-6.17, Number.POSITIVE_INFINITY)).toBe(false);
    expect(isValidPublicCoordinate(0, 0)).toBe(false);
    expect(isValidPublicCoordinate(-91, 106.63)).toBe(false);
    expect(isValidPublicCoordinate(91, 106.63)).toBe(false);
    expect(isValidPublicCoordinate(-6.17, -181)).toBe(false);
    expect(isValidPublicCoordinate(-6.17, 181)).toBe(false);
  });

  it("neutralizes CSV formula injection prefixes (=, +, -, @, leading whitespace) and quotes delimiters", () => {
    expect(sanitizeCsvCell(null)).toBe("");
    expect(sanitizeCsvCell(undefined)).toBe("");
    expect(sanitizeCsvCell(42)).toBe("42");
    expect(sanitizeCsvCell("=CMD('calc')")).toBe("'=CMD('calc')");
    expect(sanitizeCsvCell("+SUM(A1:A2)")).toBe("'+SUM(A1:A2)");
    expect(sanitizeCsvCell("-1+1")).toBe("'-1+1");
    expect(sanitizeCsvCell("@SUM(1,1)")).toBe("'@SUM(1,1)");
    expect(sanitizeCsvCell("  =1+1")).toBe("'  =1+1");
    expect(sanitizeCsvCell("Masjid; Raya")).toBe('"Masjid; Raya"');
    expect(sanitizeCsvCell('Masjid "Agung"')).toBe('"Masjid ""Agung"""');
    expect(sanitizeCsvCell("Baris1\nBaris2")).toBe('"Baris1\nBaris2"');
  });

  it("projects strictly allow-listed public DTOs and filters invalid map points", () => {
    const rawWithPii = {
      id: "m-1",
      ltmnuCode: "LTMNU-001",
      name: "Masjid Agung",
      popularName: null,
      type: "MASJID" as const,
      districtCode: "367101",
      districtName: "Tangerang",
      subDistrictCode: "36710101",
      subDistrictName: "Sukasari",
      fullAddress: "Jl. Raya",
      typology: "Masjid Agung",
      capacity: 1500,
      keNuanIdentity: "Kultural NU",
      latitude: 0,
      longitude: 0,
      completionPercentage: 100,
      verifiedAt: new Date("2026-01-01T00:00:00Z"),
      publishedAt: new Date("2026-01-02T00:00:00Z"),
      noHp: "08123456789",
      email: "secret@example.com",
      nik: "3671000000000001",
      passwordHash: "argon2id$secret",
      catatanAdmin: "Internal only",
    };

    const dto = toPublicMosqueDTO(rawWithPii);
    expect(dto.latitude).toBeNull();
    expect(dto.longitude).toBeNull();
    expect("noHp" in dto).toBe(false);
    expect("email" in dto).toBe(false);
    expect("nik" in dto).toBe(false);
    expect("passwordHash" in dto).toBe(false);
    expect("catatanAdmin" in dto).toBe(false);

    expect(toPublicMapPointDTO(rawWithPii)).toBeNull();
    const validPoint = toPublicMapPointDTO({
      ...rawWithPii,
      latitude: -6.1783,
      longitude: 106.6319,
    });
    expect(validPoint).not.toBeNull();
    expect(validPoint?.latitude).toBe(-6.1783);
  });
});
