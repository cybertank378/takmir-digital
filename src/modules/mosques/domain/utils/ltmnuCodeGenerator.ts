import { WorshipPlaceType } from "@/libs/enums";
import type { DomainWorshipPlaceType } from "@/modules/mosques/domain/types/MosqueTypes";

export type LtmnuRegistrationTier = "T1" | "T2" | "T3";

export const DEFAULT_LTMNU_TIER: LtmnuRegistrationTier = "T1";

export const LTMNU_TIER_LABELS: Readonly<Record<LtmnuRegistrationTier, string>> = {
  T1: "Terverifikasi",
  T2: "Terpublikasi + QR LTMNU",
  T3: "Terpasang Papanisasi",
};

export const LTMNU_TIER_BADGE_LABELS: Readonly<Record<LtmnuRegistrationTier, string>> = {
  T1: "T1 · Terverifikasi",
  T2: "T2 · Terpublikasi + QR LTMNU",
  T3: "T3 · Terpasang Papanisasi",
};

const TIER_RANK: Readonly<Record<LtmnuRegistrationTier, number>> = {
  T1: 1,
  T2: 2,
  T3: 3,
};

export interface FormatLtmnuCodeParams {
  readonly type: DomainWorshipPlaceType;
  readonly tier?: LtmnuRegistrationTier;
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
 * LTMNU-<JENIS>-<TIER> <KODE_WILAYAH><NO_URUT_5_DIGIT>
 * - JENIS: MA (Masjid) | MU (Musholla)
 * - TIER:
 *   - T1 = Terverifikasi (default)
 *   - T2 = Terpublikasi + QR LTMNU
 *   - T3 = Terpasang Papanisasi
 * - KODE_WILAYAH: kode kota + kecamatan + kelurahan (hingga 10 digit)
 * - NO_URUT_5_DIGIT: 5-digit sequential number (e.g. 00001)
 *
 * Examples:
 * - Masjid, T3, wilayah 3671061007, urutan 1  -> "LTMNU-MA-T3 367106100700001"
 * - Musholla, T2, wilayah 3671031002, urutan 12 -> "LTMNU-MU-T2 367103100200012"
 */
export function formatLtmnuRegistrationCode(params: FormatLtmnuCodeParams): string {
  const typeCode = params.type === WorshipPlaceType.MUSHOLLA ? "MU" : "MA";
  const tier: LtmnuRegistrationTier = params.tier ?? DEFAULT_LTMNU_TIER;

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

  return `LTMNU-${typeCode}-${tier} ${regionDigits}${seq5}`;
}

/**
 * Mengekstrak nomor urut 5 digit di akhir kode registrasi LTMNU.
 * Mengembalikan 0 jika null, undefined, atau format tidak dikenali.
 */
export function extractLtmnuSequenceNumber(ltmnuCode: string | null | undefined): number {
  const trimmed = ltmnuCode?.trim();
  if (!trimmed) {
    return 0;
  }
  const match = /(\d{5})$/.exec(trimmed);
  if (!match?.[1]) {
    return 0;
  }
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * Menghitung nomor urut berikutnya menggunakan MAX(sequence) + 1 dari kode yang sudah terbit.
 */
export function computeNextLtmnuSequence(
  existingCodes: readonly (string | null | undefined)[],
): number {
  let maxSeq = 0;
  for (const code of existingCodes) {
    const seq = extractLtmnuSequenceNumber(code);
    if (seq > maxSeq) {
      maxSeq = seq;
    }
  }
  return maxSeq + 1;
}

/**
 * Mengekstrak Tier (T1 | T2 | T3) dari kode registrasi LTMNU.
 * Kode format lama tanpa segmen tier atau null akan dianggap sebagai default "T1".
 */
export function parseLtmnuRegistrationTier(ltmnuCode?: string | null): LtmnuRegistrationTier {
  const trimmed = ltmnuCode?.trim();
  if (!trimmed) {
    return DEFAULT_LTMNU_TIER;
  }
  const match = /^LTMNU-(?:MA|MU)-(T[123])(?:\s|$)/.exec(trimmed);
  const extracted = match?.[1];
  if (extracted === "T1" || extracted === "T2" || extracted === "T3") {
    return extracted;
  }
  return DEFAULT_LTMNU_TIER;
}

/**
 * Menaikkan Tier pada kode registrasi LTMNU tanpa pernah menurunkan Tier yang lebih tinggi.
 * Mendukung format baru ("LTMNU-MA-T1 367106100700001") maupun format lama ("LTMNU-MA-367106100700001").
 */
export function upgradeLtmnuRegistrationTier(
  ltmnuCode: string | null | undefined,
  nextTier: LtmnuRegistrationTier,
): string {
  const trimmed = ltmnuCode?.trim() ?? "";
  if (!trimmed) {
    return "";
  }
  const withTierMatch = /^(LTMNU-(?:MA|MU))-(T[123])\s+(.+)$/.exec(trimmed);
  if (withTierMatch) {
    const [, prefix, currentTierRaw, suffix] = withTierMatch;
    const currentTier = currentTierRaw as LtmnuRegistrationTier;
    const targetTier = TIER_RANK[nextTier] > TIER_RANK[currentTier] ? nextTier : currentTier;
    return `${prefix}-${targetTier} ${suffix}`;
  }

  const legacyMatch = /^(LTMNU-(?:MA|MU))-(\d+)$/.exec(trimmed);
  if (legacyMatch) {
    const [, prefix, digits] = legacyMatch;
    return `${prefix}-${nextTier} ${digits}`;
  }

  return trimmed;
}
