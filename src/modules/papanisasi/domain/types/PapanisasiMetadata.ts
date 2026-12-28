import type { PapanisasiStatus, UserRole, VerificationStatus } from "@/libs/enums";

export interface PapanisasiActor {
  readonly userId: string;
  readonly role: UserRole;
  readonly name?: string;
  readonly mosqueId?: string | null;
  readonly districtCode?: string | null;
}

export interface PapanisasiPhotoRecord {
  readonly id: string;
  readonly papanisasiRequestId: string;
  readonly mosqueId?: string;
  readonly storageKey: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly sortOrder: number;
  readonly createdAt: Date;
}

export interface PapanisasiRequestRecord {
  readonly id: string;
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly mosqueLtmnuCode: string;
  readonly mosqueDistrictCode?: string | null;
  readonly mosqueDistrictName: string;
  readonly submittedById: string;
  readonly submittedByName: string;
  readonly positionDescription: string;
  readonly status: PapanisasiStatus;
  readonly submittedAt: Date;
  readonly reviewedById: string | null;
  readonly reviewedByName: string | null;
  readonly reviewedAt: Date | null;
  readonly reviewNotes: string | null;
  readonly photos: readonly PapanisasiPhotoRecord[];
}

export interface MosquePapanisasiEligibility {
  readonly id: string;
  readonly name: string;
  readonly ltmnuCode: string;
  readonly districtCode?: string | null;
  readonly verificationStatus: VerificationStatus;
}
