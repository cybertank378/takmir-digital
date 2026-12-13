import type { PrismaClient } from "@prisma/client";
import { BrandingRequestStatus, type PublicationStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type {
  BrandingRequestRepositoryPort,
  CreateBrandingRequestInput,
} from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
  MosqueBrandingEligibility,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import {
  type LtmnuRegistrationTier,
  upgradeLtmnuRegistrationTier,
} from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

const MOSQUE_SELECT = {
  select: {
    name: true,
    ltmnuCode: true,
  },
} as const;

export class PrismaBrandingRequestRepository implements BrandingRequestRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findMosqueEligibility(mosqueId: string): Promise<MosqueBrandingEligibility | null> {
    const mosque = await this.db.mosque.findUnique({
      where: { id: mosqueId },
      select: {
        id: true,
        name: true,
        ltmnuCode: true,
        verificationStatus: true,
        publicationStatus: true,
      },
    });
    return mosque ?? null;
  }

  async findActiveByMosqueAndType(
    mosqueId: string,
    type: DomainBrandingRequestType,
  ): Promise<BrandingRequestEntity | null> {
    const row = await this.db.brandingRequest.findFirst({
      where: {
        mosqueId,
        type,
        status: { in: [BrandingRequestStatus.DIAJUKAN, BrandingRequestStatus.DIPROSES] },
      },
      include: { mosque: MOSQUE_SELECT },
    });
    if (!row) return null;

    return BrandingRequestEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async hasOtherActiveRequest(mosqueId: string, excludeRequestId: string): Promise<boolean> {
    const count = await this.db.brandingRequest.count({
      where: {
        mosqueId,
        id: { not: excludeRequestId },
        status: { in: [BrandingRequestStatus.DIAJUKAN, BrandingRequestStatus.DIPROSES] },
      },
    });
    return count > 0;
  }

  async findById(requestId: string): Promise<BrandingRequestEntity | null> {
    const row = await this.db.brandingRequest.findUnique({
      where: { id: requestId },
      include: { mosque: MOSQUE_SELECT },
    });
    if (!row) return null;

    return BrandingRequestEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }

  async listByMosque(mosqueId: string): Promise<readonly BrandingRequestDTO[]> {
    const rows = await this.db.brandingRequest.findMany({
      where: { mosqueId },
      include: { mosque: MOSQUE_SELECT },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async listAll(): Promise<readonly BrandingRequestDTO[]> {
    const rows = await this.db.brandingRequest.findMany({
      include: { mosque: MOSQUE_SELECT },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    }));
  }

  async create(input: CreateBrandingRequestInput): Promise<BrandingRequestDTO> {
    const row = await this.db.brandingRequest.create({
      data: {
        mosqueId: input.mosqueId,
        requestedById: input.requestedById,
        type: input.type,
        status: BrandingRequestStatus.DIAJUKAN,
      },
      include: { mosque: MOSQUE_SELECT },
    });

    return {
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }

  async update(entity: BrandingRequestEntity): Promise<BrandingRequestDTO> {
    const dto = entity.toDTO();
    const row = await this.db.brandingRequest.update({
      where: { id: dto.id },
      data: {
        status: dto.status,
        adminNotes: dto.adminNotes,
        processedAt: dto.processedAt,
      },
      include: { mosque: MOSQUE_SELECT },
    });

    return {
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
      mosqueLtmnuCode: row.mosque.ltmnuCode,
      requestedById: row.requestedById,
      type: row.type,
      status: row.status,
      notes: row.notes,
      adminNotes: row.adminNotes,
      processedAt: row.processedAt,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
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
      const current = await this.db.mosque.findUnique({
        where: { id: params.mosqueId },
        select: { ltmnuCode: true },
      });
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

    await this.db.mosque.update({
      where: { id: params.mosqueId },
      data,
    });
  }
}
