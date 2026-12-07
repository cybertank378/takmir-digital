import { WorshipPlaceType } from "@/libs/enums";
import type { DomainWorshipPlaceType } from "@/modules/mosques/domain/types/MosqueTypes";

export interface FormatLtmnuCodeParams {
  readonly type: DomainWorshipPlaceType;
  readonly districtCode: string;
  readonly subDistrictCode?: string;
  readonly sequence: number;
}

/**
 * Generates deterministic sequential registration IDs using KTP/Kemendagri region code:
 * - LTMNU-MA-{kodeKota}{kecamatan}{kelurahan}-{seq4} (e.g. LTMNU-MA-3671061007-0001 for Masjid)
 * - LTMNU-MU-{kodeKota}{kecamatan}{kelurahan}-{seq4} (e.g. LTMNU-MU-3671061007-0001 for Musholla)
 */
export function formatLtmnuRegistrationCode(params: FormatLtmnuCodeParams): string {
  const typePrefix = params.type === WorshipPlaceType.MUSHOLLA ? "MU" : "MA";
  const subDistrictDigits = params.subDistrictCode?.replace(/\D/g, "") ?? "";
  const districtDigits = params.districtCode.replace(/\D/g, "").slice(0, 6).padStart(6, "0");
  const regionCode =
    subDistrictDigits.length >= 8 ? subDistrictDigits.slice(0, 10) : districtDigits;
  const seq = String(Math.max(1, Math.trunc(params.sequence))).padStart(4, "0");
  return `LTMNU-${typePrefix}-${regionCode}-${seq}`;
}
