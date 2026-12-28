import type { VersionDiffEntry } from "@/modules/mosques/domain/policies/MosqueVersionDiffCalculator";
import type { PublicationDecision } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
  DomainWorshipPlaceType,
} from "@/modules/mosques/domain/types/MosqueTypes";

export interface AdminMosqueListFilters {
  readonly search?: string;
  readonly districtCode?: string;
  readonly verificationStatus?: DomainVerificationStatus;
  readonly publicationStatus?: DomainPublicationStatus;
}

export interface AdminMosqueSummaryDTO {
  readonly id: string;
  readonly ltmnuCode: string | null;
  readonly name: string;
  readonly type: DomainWorshipPlaceType;
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly fullAddress?: string;
  readonly foundedYear?: number | null;
  readonly landStatus?: string | null;
  readonly verifiedAt?: Date | null;
  readonly keNuanIdentity?: string | null;
  readonly typology?: string | null;
  readonly latitude?: number | null;
  readonly longitude?: number | null;
  readonly capacity?: number | null;
  readonly phone?: string | null;
  readonly email?: string | null;
  readonly fiqhMadzhab?: string | null;
  readonly aqidahGuideline?: string | null;
  readonly tasawufReference?: string | null;
  readonly buildingStatus?: string | null;
  readonly history?: string | null;
  readonly documentCount?: number;
  readonly createdAt?: Date;
  readonly completionPercentage: number;
  readonly verificationStatus: DomainVerificationStatus;
  readonly publicationStatus: DomainPublicationStatus;
  readonly version: number;
  readonly updatedAt: Date;
}

export interface MosqueVersionHistoryEntryDTO {
  readonly id: string;
  readonly version: number;
  readonly changedByName: string;
  readonly reason: string | null;
  readonly createdAt: Date;
  readonly diffs: readonly VersionDiffEntry[];
}

export interface MosqueVersionHistoryRawRecord {
  readonly id: string;
  readonly version: number;
  readonly changedByName: string;
  readonly reason: string | null;
  readonly oldData: Readonly<Record<string, unknown>>;
  readonly newData: Readonly<Record<string, unknown>>;
  readonly createdAt: Date;
}

export interface PendingRegistrationDTO {
  readonly userId: string;
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly status: string;
  readonly createdAt: Date;
  readonly mosque: {
    readonly id: string;
    readonly ltmnuCode: string | null;
    readonly name: string;
    readonly type: DomainWorshipPlaceType;
    readonly districtName: string;
    readonly subDistrictName: string;
    readonly fullAddress: string;
  } | null;
}

export interface RegistrationListFilters {
  readonly search?: string;
  readonly status?: string;
  readonly districtCode?: string;
  readonly page?: number;
  readonly pageSize?: number;
}

export interface RegistrationStatsDTO {
  readonly total: number;
  readonly waiting: number;
  readonly active: number;
  readonly rejected: number;
}

export interface PaginatedRegistrationsDTO {
  readonly items: readonly PendingRegistrationDTO[];
  readonly total: number;
  readonly page: number;
  readonly pageSize: number;
  readonly totalPages: number;
  readonly stats: RegistrationStatsDTO;
}

export interface AtomicAuditInput {
  readonly userId: string;
  readonly ipHash: string | null;
  readonly userAgent: string | null;
}

export interface MosqueVerificationRepositoryPort {
  findMosqueStatuses(mosqueId: string): Promise<{
    readonly id: string;
    readonly name?: string;
    readonly ltmnuCode?: string | null;
    readonly districtCode?: string;
    readonly verificationStatus: DomainVerificationStatus;
    readonly publicationStatus: DomainPublicationStatus;
  } | null>;
  findRegistrationDistrictCode?(userId: string): Promise<string | null | undefined>;
  transitionVerificationAtomic(input: {
    readonly mosqueId: string;
    readonly fromStatus: DomainVerificationStatus;
    readonly toStatus: DomainVerificationStatus;
    readonly adminId: string | null;
    readonly superAdminId: string | null;
    readonly notes: string;
    readonly auditAction: string;
    readonly audit: AtomicAuditInput;
  }): Promise<{ readonly ltmnuCode: string | null } | undefined>;
  decidePublicationAtomic(input: {
    readonly mosqueId: string;
    readonly decision: PublicationDecision;
    readonly notes: string;
    readonly audit: AtomicAuditInput;
  }): Promise<void>;
  listMosquesAdmin(filters: AdminMosqueListFilters): Promise<readonly AdminMosqueSummaryDTO[]>;
  listVersionHistories(mosqueId: string): Promise<readonly MosqueVersionHistoryRawRecord[]>;
  listRegistrations(status?: string): Promise<readonly PendingRegistrationDTO[]>;
  listRegistrationsPaginated(filters: RegistrationListFilters): Promise<PaginatedRegistrationsDTO>;
  decideRegistrationAccount(input: {
    readonly userId: string;
    readonly decision: "AKTIF" | "DITOLAK";
    readonly notes: string;
    readonly audit: AtomicAuditInput;
  }): Promise<{
    readonly id: string;
    readonly status: string;
    readonly mosqueId?: string | null;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string | null;
  } | null>;
}
