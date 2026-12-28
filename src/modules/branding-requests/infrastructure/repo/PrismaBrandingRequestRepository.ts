import type { PublicationStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import {
  buildCountOtherActiveBrandingRequestsArgs,
  buildCreateBrandingRequestArgs,
  buildFindActiveBrandingRequestArgs,
  buildFindBrandingRequestByIdArgs,
  buildFindMosqueBrandingEligibilityArgs,
  buildFindMosqueLtmnuCodeArgs,
  buildListAllBrandingRequestsArgs,
  buildListBrandingRequestsByMosqueArgs,
  buildUpdateBrandingRequestArgs,
  buildUpdateMosqueBrandingSyncArgs,
} from "@/modules/branding-requests/domain/builders/BrandingRequestQueryBuilder";
import type { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type {
  BrandingRequestRepositoryPort,
  CreateBrandingRequestInput,
} from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import {
  mapBrandingRequestRowToDTO,
  mapBrandingRequestRowToEntity,
} from "@/modules/branding-requests/domain/mappers/BrandingRequestMapper";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
  MosqueBrandingEligibility,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import {
  type LtmnuRegistrationTier,
  upgradeLtmnuRegistrationTier,
} from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

export class PrismaBrandingRequestRepository implements BrandingRequestRepositoryPort {
  async findMosqueEligibility(mosqueId: string): Promise<MosqueBrandingEligibility | null> {
    const mosque = await prisma.mosque.findUnique(buildFindMosqueBrandingEligibilityArgs(mosqueId));
    if (!mosque) return null;
    return {
      ...mosque,
      ltmnuCode: mosque.ltmnuCode ?? "",
    };
  }

  async findActiveByMosqueAndType(
    mosqueId: string,
    type: DomainBrandingRequestType,
  ): Promise<BrandingRequestEntity | null> {
    const row = await prisma.brandingRequest.findFirst(
      buildFindActiveBrandingRequestArgs(mosqueId, type),
    );
    return row ? mapBrandingRequestRowToEntity(row) : null;
  }

  async hasOtherActiveRequest(mosqueId: string, excludeRequestId: string): Promise<boolean> {
    const count = await prisma.brandingRequest.count(
      buildCountOtherActiveBrandingRequestsArgs(mosqueId, excludeRequestId),
    );
    return count > 0;
  }

  async findById(requestId: string): Promise<BrandingRequestEntity | null> {
    const row = await prisma.brandingRequest.findUnique(
      buildFindBrandingRequestByIdArgs(requestId),
    );
    return row ? mapBrandingRequestRowToEntity(row) : null;
  }

  async listByMosque(mosqueId: string): Promise<readonly BrandingRequestDTO[]> {
    const rows = await prisma.brandingRequest.findMany(
      buildListBrandingRequestsByMosqueArgs(mosqueId),
    );
    return rows.map(mapBrandingRequestRowToDTO);
  }

  async listAll(districtCode?: string): Promise<readonly BrandingRequestDTO[]> {
    const rows = await prisma.brandingRequest.findMany(
      buildListAllBrandingRequestsArgs(districtCode),
    );
    return rows.map(mapBrandingRequestRowToDTO);
  }

  async create(input: CreateBrandingRequestInput): Promise<BrandingRequestDTO> {
    const row = await prisma.brandingRequest.create(buildCreateBrandingRequestArgs(input));
    return mapBrandingRequestRowToDTO(row);
  }

  async update(entity: BrandingRequestEntity): Promise<BrandingRequestDTO> {
    const row = await prisma.brandingRequest.update(buildUpdateBrandingRequestArgs(entity));
    return mapBrandingRequestRowToDTO(row);
  }

  async syncMosquePublicationAndQr(params: {
    readonly mosqueId: string;
    readonly publicationStatus?: PublicationStatus;
    readonly qrPrintedAt?: Date;
    readonly targetTier?: LtmnuRegistrationTier;
  }): Promise<void> {
    const data: {
      publicationStatus?: PublicationStatus;
      publishedAt?: Date;
      ltmnuCode?: string;
    } = {};

    if (params.publicationStatus !== undefined) {
      data.publicationStatus = params.publicationStatus;
      if (params.publicationStatus === "DISETUJUI") {
        data.publishedAt = params.qrPrintedAt ?? new Date();
      }
    }
    if (params.targetTier !== undefined) {
      const current = await prisma.mosque.findUnique(buildFindMosqueLtmnuCodeArgs(params.mosqueId));
      if (current?.ltmnuCode) {
        const upgradedCode = upgradeLtmnuRegistrationTier(current.ltmnuCode, params.targetTier);
        if (upgradedCode !== current.ltmnuCode) {
          data.ltmnuCode = upgradedCode;
        }
      }
    }

    if (Object.keys(data).length === 0) {
      return;
    }

    await prisma.mosque.update(buildUpdateMosqueBrandingSyncArgs(params.mosqueId, data));
  }
}
