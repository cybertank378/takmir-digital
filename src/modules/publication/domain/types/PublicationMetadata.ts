import type { PublicationStatus, UserRole } from "@/libs/enums";

export type PublicationSlaState = "ON_TRACK" | "DUE_SOON" | "OVERDUE" | "COMPLETED";

export interface PublicationActor {
  readonly userId: string;
  readonly role: UserRole;
  readonly districtCode?: string | null;
}

export interface PublicationEvidenceRecord {
  readonly id: string;
  readonly publicationRequestId: string;
  readonly storageKey: string;
  readonly fileName: string;
  readonly mimeType: string;
  readonly sizeBytes: number;
  readonly sortOrder: number;
  readonly createdAt: Date;
}

export interface PublicationRequestRecord {
  readonly id: string;
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly mosqueLtmnuCode: string;
  readonly mosqueDistrictCode?: string | null;
  readonly submittedById: string;
  readonly submittedByName: string;
  readonly chronology: string;
  readonly status: PublicationStatus;
  readonly submittedAt: Date;
  readonly slaDueAt: Date;
  readonly reviewedById: string | null;
  readonly reviewedByName: string | null;
  readonly reviewedAt: Date | null;
  readonly reviewNotes: string | null;
  readonly evidences: readonly PublicationEvidenceRecord[];
}
