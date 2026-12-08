import { WorshipPlaceType } from "@/libs/enums";
import type { DomainWorshipPlaceType } from "@/modules/mosques/domain/types/MosqueTypes";

export interface FormatLtmnuCodeParams {
  readonly type: DomainWorshipPlaceType;
  readonly cityCode?: string;
  readonly districtCode: string;
  readonly subDistrictCode?: string;
  readonly sequence: number;
}

function normalizeDigits(value: string | undefined): string {
  return value ? value.replace(/\D/g, "") : "";
}

/**
 * Generates registration code in format:
 * LTMNU-<JENIS>-<KODE_KOTA><KODE_KECAMATAN><KODE_KELURAHAN><NO_URUT_5_DIGIT>
 * - JENIS: MA (Masjid) | MU (Mushola)
 * - NO_URUT_5_DIGIT: 5-digit sequential number (e.g. 00001)
 */
export function formatLtmnuRegistrationCode(params: FormatLtmnuCodeParams): string {
  const typeCode = params.type === WorshipPlaceType.MUSHOLLA ? "MU" : "MA";

  const subDistrictDigits = normalizeDigits(params.subDistrictCode);
  const districtDigits = normalizeDigits(params.districtCode);
  const cityDigits = normalizeDigits(params.cityCode);

  // Jika subDistrictCode sudah memuat kode kota+kecamatan+kelurahan (10 digit), pakai langsung.
  // Jika subDistrictCode hanya kode kelurahan (misal 3 digit), gabungkan dengan cityCode (4 digit) + districtCode (2 digit / 6 digit).
  let regionDigits = "";
  if (subDistrictDigits.length >= 10) {
    regionDigits = subDistrictDigits.slice(0, 10);
  } else if (subDistrictDigits.length > 0) {
    const combinedDistrict =
      districtDigits.length >= 6
        ? districtDigits.slice(0, 6)
        : `${cityDigits.slice(0, 4)}${districtDigits.slice(0, 2)}`;
    regionDigits = `${combinedDistrict}${subDistrictDigits}`;
  } else if (districtDigits.length >= 6) {
    regionDigits = districtDigits.slice(0, 6);
  } else {
    regionDigits = `${cityDigits.slice(0, 4)}${districtDigits}`;
  }

  const seq5 = String(Math.max(1, Math.trunc(params.sequence))).padStart(5, "0");

  return `LTMNU-${typeCode}-${regionDigits}${seq5}`;
}
