import { WorshipPlaceType } from "@/libs/enums";
import type { DomainWorshipPlaceType } from "@/modules/mosques/domain/types/MosqueTypes";

export interface FormatLtmnuCodeParams {
  readonly type: DomainWorshipPlaceType;
  readonly districtCode: string;
  readonly sequence: number;
}

/**
 * Generates deterministic sequential registration IDs:
 * - LTMNU-MA-367106-0001 (Masjid)
 * - LTMNU-MU-367106-0001 (Musholla)
 */
export function formatLtmnuRegistrationCode(params: FormatLtmnuCodeParams): string {
  const typePrefix = params.type === WorshipPlaceType.MUSHOLLA ? "MU" : "MA";
  const cleanDistrict = params.districtCode.replace(/\D/g, "").slice(0, 6).padStart(6, "0");
  const seq = String(Math.max(1, Math.trunc(params.sequence))).padStart(4, "0");
  return `LTMNU-${typePrefix}-${cleanDistrict}-${seq}`;
}
