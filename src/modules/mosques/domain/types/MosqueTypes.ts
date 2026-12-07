export type DomainWorshipPlaceType = "MASJID" | "MUSHOLLA";

export type DomainDataCompletionStatus = "BELUM_MENGISI" | "DRAFT" | "LENGKAP";

export type DomainVerificationStatus =
  | "BELUM_MENGISI"
  | "DRAFT"
  | "DIAJUKAN"
  | "DALAM_PEMERIKSAAN"
  | "DIREKOMENDASIKAN"
  | "PERLU_REVISI"
  | "TERVERIFIKASI"
  | "DITOLAK"
  | "NONAKTIF";

export type DomainPublicationStatus =
  | "BELUM_DIAJUKAN"
  | "MENUNGGU_PERSETUJUAN"
  | "DISETUJUI"
  | "DITOLAK";

export type DomainDocumentCategory =
  | "FOTO_UTAMA"
  | "LOGO_MASJID"
  | "FOTO_RUANG_UTAMA"
  | "FOTO_WUDU"
  | "FOTO_RUANG_PEREMPUAN"
  | "FOTO_FASILITAS_LAIN"
  | "SK_PENGURUS"
  | "LEGALITAS"
  | "LAINNYA";

export interface MosqueDocumentDTO {
  readonly id: string;
  readonly mosqueId: string;
  readonly category: DomainDocumentCategory;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly createdAt: Date;
}

export interface MosqueSocialMediaDTO {
  readonly platform: string;
  readonly handleOrUrl: string;
}

export interface MosqueProfileDTO {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly popularName: string | null;
  readonly type: DomainWorshipPlaceType;
  readonly foundedYear: number | null;
  readonly simasRegistered: boolean;
  readonly simasNumber: string | null;
  readonly shortDescription: string | null;
  readonly districtCode: string;
  readonly districtName: string;
  readonly subDistrictCode: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly postalCode: string | null;
  readonly googleMapsUrl: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly founders: string | null;
  readonly history: string | null;
  readonly landStatus: string | null;
  readonly landAreaSqm: number | null;
  readonly buildingStatus: string | null;
  readonly aiwCertificateNumber: string | null;
  readonly keNuanIdentity: string | null;
  readonly fiqhMadzhab: string | null;
  readonly aqidahGuideline: string | null;
  readonly tasawufReference: string | null;
  readonly strukturNu: readonly string[];
  readonly amaliahAswaja: readonly string[];
  readonly tradisiKegiatan: readonly string[];
  readonly typology: string | null;
  readonly capacity: number | null;
  readonly karakteristikLingkungan: readonly string[];
  readonly fungsiUtama: readonly string[];
  readonly documents: readonly MosqueDocumentDTO[];
  readonly socialMedia: readonly MosqueSocialMediaDTO[];
  readonly completionPercentage: number;
  readonly dataCompletionStatus: DomainDataCompletionStatus;
  readonly verificationStatus: DomainVerificationStatus;
  readonly publicationStatus: DomainPublicationStatus;
  readonly version: number;
  readonly submittedAt: Date | null;
  readonly verifiedAt: Date | null;
}

export interface PengurusDashboardDTO {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly simasNumber: string | null;
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly type: DomainWorshipPlaceType;
  readonly completionPercentage: number;
  readonly dataCompletionStatus: DomainDataCompletionStatus;
  readonly verificationStatus: DomainVerificationStatus;
  readonly publicationStatus: DomainPublicationStatus;
  readonly counts: {
    readonly profileCompletion: number;
    readonly takmirCount: number;
    readonly facilityCount: number;
    readonly activityAnsweredCount: number;
  };
  readonly recentActivities: readonly {
    readonly id: string;
    readonly action: string;
    readonly createdAt: Date;
  }[];
}

export interface SaveStep1Input {
  readonly step: 1;
  readonly name: string;
  readonly popularName?: string | null;
  readonly type: DomainWorshipPlaceType;
  readonly foundedYear?: number | null;
  readonly simasRegistered: boolean;
  readonly simasNumber?: string | null;
  readonly shortDescription?: string | null;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
  readonly postalCode?: string | null;
  readonly googleMapsUrl?: string | null;
  readonly latitude?: number | null;
  readonly longitude?: number | null;
  readonly phone?: string | null;
  readonly email?: string | null;
  readonly founders?: string | null;
  readonly history?: string | null;
  readonly landStatus?: string | null;
  readonly landAreaSqm?: number | null;
  readonly buildingStatus?: string | null;
  readonly aiwCertificateNumber?: string | null;
}

export interface SaveStep2Input {
  readonly step: 2;
  readonly keNuanIdentity: string;
  readonly strukturNu: readonly string[];
  readonly amaliahAswaja: readonly string[];
  readonly tradisiKegiatan: readonly string[];
  readonly fiqhMadzhab?: string | null;
  readonly aqidahGuideline?: string | null;
  readonly tasawufReference?: string | null;
}

export interface SaveStep3Input {
  readonly step: 3;
  readonly typology: string;
  readonly capacity: number;
  readonly karakteristikLingkungan: readonly string[];
  readonly fungsiUtama: readonly string[];
}

export interface SaveStep5Input {
  readonly step: 5;
  readonly socialMedia: readonly MosqueSocialMediaDTO[];
}

export type SaveMosqueStepInput = SaveStep1Input | SaveStep2Input | SaveStep3Input | SaveStep5Input;
