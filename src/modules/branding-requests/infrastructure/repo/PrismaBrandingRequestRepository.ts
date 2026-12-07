import type { PrismaClient } from "@prisma/client";
import { BrandingRequestStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import { BrandingRequestEntity } from "@/modules/branding-requests/domain/entities/BrandingRequestEntity";
import type {
  BrandingRequestRepositoryPort,
  CreateBrandingRequestInput,
} from "@/modules/branding-requests/domain/interfaces/BrandingRequestRepositoryPort";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export class PrismaBrandingRequestRepository implements BrandingRequestRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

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
      include: { mosque: { select: { name: true } } },
    });
    if (!row) return null;

    return BrandingRequestEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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

  async findById(requestId: string): Promise<BrandingRequestEntity | null> {
    const row = await this.db.brandingRequest.findUnique({
      where: { id: requestId },
      include: { mosque: { select: { name: true } } },
    });
    if (!row) return null;

    return BrandingRequestEntity.reconstitute(row.id, {
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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
      include: { mosque: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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
      include: { mosque: { select: { name: true } } },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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
        notes: input.notes,
      },
      include: { mosque: { select: { name: true } } },
    });

    return {
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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
      include: { mosque: { select: { name: true } } },
    });

    return {
      id: row.id,
      mosqueId: row.mosqueId,
      mosqueName: row.mosque.name,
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
}
