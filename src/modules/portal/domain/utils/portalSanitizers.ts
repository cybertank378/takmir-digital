import type {
  PublicMapPointDTO,
  PublicMosqueDTO,
  PublicWorshipPlaceType,
} from "@/modules/portal/domain/types/PortalTypes";

export interface RawPublicMosqueCandidate {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly popularName: string | null;
  readonly type: PublicWorshipPlaceType;
  readonly districtCode: string;
  readonly districtName: string;
  readonly subDistrictCode: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly typology: string | null;
  readonly capacity: number | null;
  readonly keNuanIdentity: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly completionPercentage: number;
  readonly verifiedAt: Date | null;
  readonly publishedAt: Date | null;
  readonly verificationStatus?: string;
  readonly publicationStatus?: string;
}

const FORMULA_PREFIX_PATTERN = /^[\t\r ]*[=+\-@]/;

export function isValidPublicCoordinate(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): boolean {
  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined
  ) {
    return false;
  }
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return false;
  }
  if (latitude === 0 && longitude === 0) {
    return false;
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    return false;
  }
  return true;
}

export function sanitizeCsvCell(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  const neutralized = FORMULA_PREFIX_PATTERN.test(str) ? `'${str}` : str;

  if (
    neutralized.includes(";") ||
    neutralized.includes('"') ||
    neutralized.includes("\n") ||
    neutralized.includes("\r")
  ) {
    return `"${neutralized.replaceAll('"', '""')}"`;
  }

  return neutralized;
}

export function toPublicMosqueDTO(raw: RawPublicMosqueCandidate): PublicMosqueDTO {
  const validCoords = isValidPublicCoordinate(raw.latitude, raw.longitude);
  return {
    id: raw.id,
    ltmnuCode: raw.ltmnuCode,
    name: raw.name,
    popularName: raw.popularName,
    type: raw.type,
    districtCode: raw.districtCode,
    districtName: raw.districtName,
    subDistrictCode: raw.subDistrictCode,
    subDistrictName: raw.subDistrictName,
    fullAddress: raw.fullAddress,
    typology: raw.typology,
    capacity: raw.capacity,
    keNuanIdentity: raw.keNuanIdentity,
    latitude: validCoords ? (raw.latitude as number) : null,
    longitude: validCoords ? (raw.longitude as number) : null,
    completionPercentage: raw.completionPercentage,
    verifiedAt: raw.verifiedAt,
    publishedAt: raw.publishedAt,
  };
}

export function toPublicMapPointDTO(raw: RawPublicMosqueCandidate): PublicMapPointDTO | null {
  if (!isValidPublicCoordinate(raw.latitude, raw.longitude)) {
    return null;
  }
  return {
    id: raw.id,
    ltmnuCode: raw.ltmnuCode,
    name: raw.name,
    type: raw.type,
    districtName: raw.districtName,
    subDistrictName: raw.subDistrictName,
    fullAddress: raw.fullAddress,
    typology: raw.typology,
    capacity: raw.capacity,
    latitude: raw.latitude as number,
    longitude: raw.longitude as number,
  };
}
