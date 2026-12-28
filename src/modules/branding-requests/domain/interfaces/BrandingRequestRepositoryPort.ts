import type { PublicationStatus } from "@/libs/enums";
import type { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
  MosqueBrandingEligibility,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { LtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

export interface CreateBrandingRequestInput {
  readonly mosqueId: string;
  readonly requestedById: string;
  readonly type: DomainBrandingRequestType;
}

export interface BrandingRequestRepositoryPort {
  findActiveByMosqueAndType(
    mosqueId: string,
    type: DomainBrandingRequestType,
  ): Promise<BrandingRequestEntity | null>;
  findById(requestId: string): Promise<BrandingRequestEntity | null>;
  listByMosque(mosqueId: string): Promise<readonly BrandingRequestDTO[]>;
  listAll(districtCode?: string): Promise<readonly BrandingRequestDTO[]>;
  create(input: CreateBrandingRequestInput): Promise<BrandingRequestDTO>;
  update(entity: BrandingRequestEntity): Promise<BrandingRequestDTO>;
  findMosqueEligibility?(mosqueId: string): Promise<MosqueBrandingEligibility | null>;
  hasOtherActiveRequest?(mosqueId: string, excludeRequestId: string): Promise<boolean>;
  syncMosquePublicationAndQr?(params: {
    readonly mosqueId: string;
    readonly publicationStatus?: PublicationStatus;
    readonly qrPrintedAt?: Date;
    readonly targetTier?: LtmnuRegistrationTier;
  }): Promise<void>;
}
