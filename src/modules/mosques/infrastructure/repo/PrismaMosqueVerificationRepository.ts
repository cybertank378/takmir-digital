import type { Prisma, PrismaClient } from "@prisma/client";
import { AccountStatus, PublicationStatus, UserRole, VerificationStatus } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import type {
  AdminMosqueListFilters,
  AdminMosqueSummaryDTO,
  AtomicAuditInput,
  MosqueVerificationRepositoryPort,
  MosqueVersionHistoryRawRecord,
  PaginatedRegistrationsDTO,
  PendingRegistrationDTO,
  RegistrationListFilters,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { PublicationDecision } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";

export class PrismaMosqueVerificationRepository implements MosqueVerificationRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findMosqueStatuses(mosqueId: string): Promise<{
    readonly id: string;
    readonly name: string;
    readonly ltmnuCode: string;
    readonly verificationStatus: DomainVerificationStatus;
    readonly publicationStatus: DomainPublicationStatus;
  } | null> {
    return this.db.mosque.findUnique({
      where: { id: mosqueId },
      select: {
        id: true,
        name: true,
        ltmnuCode: true,
        verificationStatus: true,
        publicationStatus: true,
      },
    });
  }

  async transitionVerificationAtomic(input: {
    readonly mosqueId: string;
    readonly fromStatus: DomainVerificationStatus;
    readonly toStatus: DomainVerificationStatus;
    readonly adminId: string | null;
    readonly superAdminId: string | null;
    readonly notes: string;
    readonly auditAction: string;
    readonly audit: AtomicAuditInput;
  }): Promise<void> {
    await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update({
        where: { id: input.mosqueId },
        data: {
          verificationStatus: input.toStatus,
          ...(input.toStatus === VerificationStatus.TERVERIFIKASI
            ? { verifiedAt: new Date() }
            : {}),
        },
      });

      await tx.verificationLog.create({
        data: {
          mosqueId: input.mosqueId,
          fromStatus: input.fromStatus,
          toStatus: input.toStatus,
          adminId: input.adminId,
          superAdminId: input.superAdminId,
          notes: input.notes,
        },
      });

      await tx.auditLog.create({
        data: {
          action: input.auditAction,
          entityType: "Mosque",
          entityId: input.mosqueId,
          userId: input.audit.userId,
          mosqueId: input.mosqueId,
          ipHash: input.audit.ipHash,
          userAgent: input.audit.userAgent,
          metadata: {
            fromStatus: input.fromStatus,
            toStatus: input.toStatus,
          },
        },
      });
    });
  }

  async decidePublicationAtomic(input: {
    readonly mosqueId: string;
    readonly decision: PublicationDecision;
    readonly notes: string;
    readonly audit: AtomicAuditInput;
  }): Promise<void> {
    await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update({
        where: { id: input.mosqueId },
        data: {
          publicationStatus: input.decision,
          publishedAt: input.decision === PublicationStatus.DISETUJUI ? new Date() : null,
        },
      });

      await tx.auditLog.create({
        data: {
          action: `MOSQUE_PUBLICATION_${input.decision}`,
          entityType: "Mosque",
          entityId: input.mosqueId,
          userId: input.audit.userId,
          mosqueId: input.mosqueId,
          ipHash: input.audit.ipHash,
          userAgent: input.audit.userAgent,
          metadata: {
            decision: input.decision,
            notes: input.notes,
          },
        },
      });

      if (input.decision === PublicationStatus.DISETUJUI) {
        await tx.auditLog.create({
          data: {
            action: "MOSQUE_QR_STICKER_ISSUED",
            entityType: "Mosque",
            entityId: input.mosqueId,
            userId: input.audit.userId,
            mosqueId: input.mosqueId,
            ipHash: input.audit.ipHash,
            userAgent: input.audit.userAgent,
            metadata: {
              notification:
                "Kartu QR Code dan Sticker Registrasi LTMNU telah diterbitkan dan siap diunduh.",
            },
          },
        });
      }
    });
  }

  async listMosquesAdmin(
    filters: AdminMosqueListFilters,
  ): Promise<readonly AdminMosqueSummaryDTO[]> {
    const search = filters.search?.trim();

    const rows = await this.db.mosque.findMany({
      where: {
        districtCode: filters.districtCode || undefined,
        verificationStatus: filters.verificationStatus || undefined,
        publicationStatus: filters.publicationStatus || undefined,
        ...(search
          ? {
              OR: [
                { name: { contains: search, mode: "insensitive" } },
                { ltmnuCode: { contains: search, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      select: {
        id: true,
        ltmnuCode: true,
        name: true,
        type: true,
        fullAddress: true,
        foundedYear: true,
        landStatus: true,
        verifiedAt: true,
        keNuanIdentity: true,
        typology: true,
        latitude: true,
        longitude: true,
        capacity: true,
        phone: true,
        email: true,
        fiqhMadzhab: true,
        aqidahGuideline: true,
        tasawufReference: true,
        buildingStatus: true,
        history: true,
        createdAt: true,
        completionPercentage: true,
        verificationStatus: true,
        publicationStatus: true,
        version: true,
        updatedAt: true,
        district: { select: { name: true } },
        subDistrict: { select: { name: true } },
        _count: { select: { documents: true } },
      },
      orderBy: { updatedAt: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      ltmnuCode: row.ltmnuCode,
      name: row.name,
      type: row.type,
      districtName: row.district.name,
      subDistrictName: row.subDistrict.name,
      fullAddress: row.fullAddress,
      foundedYear: row.foundedYear,
      landStatus: row.landStatus,
      verifiedAt: row.verifiedAt,
      keNuanIdentity: row.keNuanIdentity,
      typology: row.typology,
      latitude: row.latitude,
      longitude: row.longitude,
      capacity: row.capacity,
      phone: row.phone,
      email: row.email,
      fiqhMadzhab: row.fiqhMadzhab,
      aqidahGuideline: row.aqidahGuideline,
      tasawufReference: row.tasawufReference,
      buildingStatus: row.buildingStatus,
      history: row.history,
      documentCount: row._count.documents,
      createdAt: row.createdAt,
      completionPercentage: row.completionPercentage,
      verificationStatus: row.verificationStatus,
      publicationStatus: row.publicationStatus,
      version: row.version,
      updatedAt: row.updatedAt,
    }));
  }

  async listVersionHistories(mosqueId: string): Promise<readonly MosqueVersionHistoryRawRecord[]> {
    const rows = await this.db.mosqueVersionHistory.findMany({
      where: { mosqueId },
      include: {
        changedBy: { select: { name: true } },
      },
      orderBy: { version: "desc" },
    });

    return rows.map((row) => ({
      id: row.id,
      version: row.version,
      changedByName: row.changedBy.name,
      reason: row.reason,
      oldData: (row.oldData as Record<string, unknown>) ?? {},
      newData: (row.newData as Record<string, unknown>) ?? {},
      createdAt: row.createdAt,
    }));
  }

  async listRegistrations(status?: string): Promise<readonly PendingRegistrationDTO[]> {
    const rows = await this.db.user.findMany({
      where: {
        role: UserRole.PENGURUS_MASJID,
        ...(status ? { status: status as AccountStatus } : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        phone: true,
        status: true,
        createdAt: true,
        mosque: {
          select: {
            id: true,
            ltmnuCode: true,
            name: true,
            type: true,
            fullAddress: true,
            district: { select: { name: true } },
            subDistrict: { select: { name: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return rows.map((row) => ({
      userId: row.id,
      name: row.name,
      email: row.email,
      username: row.username,
      phone: row.phone,
      status: row.status,
      createdAt: row.createdAt,
      mosque: row.mosque
        ? {
            id: row.mosque.id,
            ltmnuCode: row.mosque.ltmnuCode,
            name: row.mosque.name,
            type: row.mosque.type,
            districtName: row.mosque.district.name,
            subDistrictName: row.mosque.subDistrict.name,
            fullAddress: row.mosque.fullAddress,
          }
        : null,
    }));
  }

  async listRegistrationsPaginated(
    filters: RegistrationListFilters,
  ): Promise<PaginatedRegistrationsDTO> {
    const page = Math.max(1, Math.floor(filters.page ?? 1));
    const pageSize = Math.min(100, Math.max(1, Math.floor(filters.pageSize ?? 10)));
    const search = filters.search?.trim();
    const status = filters.status?.trim();

    const where: Prisma.UserWhereInput = {
      role: UserRole.PENGURUS_MASJID,
      ...(status && status !== "ALL" ? { status: status as AccountStatus } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: "insensitive" } },
              { email: { contains: search, mode: "insensitive" } },
              { username: { contains: search, mode: "insensitive" } },
              { mosque: { is: { name: { contains: search, mode: "insensitive" } } } },
              { mosque: { is: { ltmnuCode: { contains: search, mode: "insensitive" } } } },
            ],
          }
        : {}),
    };

    const [rows, total, grouped] = await Promise.all([
      this.db.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          username: true,
          phone: true,
          status: true,
          createdAt: true,
          mosque: {
            select: {
              id: true,
              ltmnuCode: true,
              name: true,
              type: true,
              fullAddress: true,
              district: { select: { name: true } },
              subDistrict: { select: { name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.db.user.count({ where }),
      this.db.user.groupBy({
        by: ["status"],
        where: { role: UserRole.PENGURUS_MASJID },
        _count: { _all: true },
      }),
    ]);

    let statsTotal = 0;
    let waiting = 0;
    let active = 0;
    let rejected = 0;

    for (const g of grouped) {
      const count = g._count._all;
      statsTotal += count;
      if (g.status === AccountStatus.MENUNGGU_PERSETUJUAN) waiting += count;
      if (g.status === AccountStatus.AKTIF) active += count;
      if (g.status === AccountStatus.DITOLAK) rejected += count;
    }

    return {
      items: rows.map((row) => ({
        userId: row.id,
        name: row.name,
        email: row.email,
        username: row.username,
        phone: row.phone,
        status: row.status,
        createdAt: row.createdAt,
        mosque: row.mosque
          ? {
              id: row.mosque.id,
              ltmnuCode: row.mosque.ltmnuCode,
              name: row.mosque.name,
              type: row.mosque.type,
              districtName: row.mosque.district.name,
              subDistrictName: row.mosque.subDistrict.name,
              fullAddress: row.mosque.fullAddress,
            }
          : null,
      })),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      stats: {
        total: statsTotal,
        waiting,
        active,
        rejected,
      },
    };
  }

  async decideRegistrationAccount(input: {
    readonly userId: string;
    readonly decision: "AKTIF" | "DITOLAK";
    readonly notes: string;
    readonly audit: AtomicAuditInput;
  }): Promise<{
    readonly id: string;
    readonly status: string;
    readonly mosqueId: string | null;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
  } | null> {
    const existing = await this.db.user.findUnique({
      where: { id: input.userId },
      select: {
        id: true,
        mosqueId: true,
        status: true,
        mosque: { select: { name: true, ltmnuCode: true } },
      },
    });
    if (!existing) return null;

    const updated = await this.db.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.update({
        where: { id: input.userId },
        data: {
          status: input.decision,
          ...(input.decision === AccountStatus.AKTIF
            ? { emailVerifiedAt: new Date() }
            : { sessionVersion: { increment: 1 } }),
        },
        select: { id: true, status: true },
      });

      await tx.auditLog.create({
        data: {
          action: `REGISTRATION_ACCOUNT_${input.decision}`,
          entityType: "User",
          entityId: input.userId,
          userId: input.audit.userId,
          mosqueId: existing.mosqueId,
          ipHash: input.audit.ipHash,
          userAgent: input.audit.userAgent,
          metadata: {
            previousStatus: existing.status,
            newStatus: input.decision,
            notes: input.notes,
          },
        },
      });

      return user;
    });

    return {
      ...updated,
      mosqueId: existing.mosqueId,
      mosqueName: existing.mosque?.name,
      ltmnuCode: existing.mosque?.ltmnuCode,
    };
  }
}
