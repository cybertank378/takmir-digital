import type { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export interface CreateBrandingRequestInput {
  readonly mosqueId: string;
  readonly requestedById: string;
  readonly type: DomainBrandingRequestType;
  readonly notes: string | null;
}

export interface BrandingRequestRepositoryPort {
  findActiveByMosqueAndType(
    mosqueId: string,
    type: DomainBrandingRequestType,
  ): Promise<BrandingRequestEntity | null>;
  findById(requestId: string): Promise<BrandingRequestEntity | null>;
  listByMosque(mosqueId: string): Promise<readonly BrandingRequestDTO[]>;
  listAll(): Promise<readonly BrandingRequestDTO[]>;
  create(input: CreateBrandingRequestInput): Promise<BrandingRequestDTO>;
  update(entity: BrandingRequestEntity): Promise<BrandingRequestDTO>;
}
