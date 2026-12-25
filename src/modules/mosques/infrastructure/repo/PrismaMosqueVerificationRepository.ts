import { PublicationStatus } from "@/libs/enums";
import { type Prisma, prisma } from "@/libs/prisma";
import {
  buildDecidePublicationAtomicArgs,
  buildDecideRegistrationAccountTxArgs,
  buildFindMosqueStatusesArgs,
  buildFindRegistrationDecisionUserArgs,
  buildListMosquesAdminArgs,
  buildListRegistrationsArgs,
  buildListRegistrationsPaginatedArgs,
  buildListVersionHistoriesArgs,
  buildTransitionVerificationAtomicArgs,
} from "@/modules/mosques/domain/builders/MosqueQueryBuilder";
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
import {
  mapAdminMosqueRowToSummaryDTO,
  mapPaginatedRegistrationsToDTO,
  mapPendingRegistrationRowToDTO,
  mapVersionHistoryRowToRecord,
} from "@/modules/mosques/domain/mappers/MosqueMapper";
import type { PublicationDecision } from "@/modules/mosques/domain/policies/PublicationPolicy";
import type {
  DomainPublicationStatus,
  DomainVerificationStatus,
} from "@/modules/mosques/domain/types/MosqueTypes";

export class PrismaMosqueVerificationRepository implements MosqueVerificationRepositoryPort {
  async findMosqueStatuses(mosqueId: string): Promise<{
    readonly id: string;
    readonly name: string;
    readonly ltmnuCode: string;
    readonly verificationStatus: DomainVerificationStatus;
    readonly publicationStatus: DomainPublicationStatus;
  } | null> {
    return prisma.mosque.findUnique(buildFindMosqueStatusesArgs(mosqueId));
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
    const { mosqueUpdateArgs, verificationLogArgs, auditLogArgs } =
      buildTransitionVerificationAtomicArgs(input);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update(mosqueUpdateArgs);
      await tx.verificationLog.create(verificationLogArgs);
      await tx.auditLog.create(auditLogArgs);
    });
  }

  async decidePublicationAtomic(input: {
    readonly mosqueId: string;
    readonly decision: PublicationDecision;
    readonly notes: string;
    readonly audit: AtomicAuditInput;
  }): Promise<void> {
    const { mosqueUpdateArgs, decisionAuditArgs, qrAuditArgs } =
      buildDecidePublicationAtomicArgs(input);

    await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      await tx.mosque.update(mosqueUpdateArgs);
      await tx.auditLog.create(decisionAuditArgs);

      if (input.decision === PublicationStatus.DISETUJUI) {
        await tx.auditLog.create(qrAuditArgs);
      }
    });
  }

  async listMosquesAdmin(
    filters: AdminMosqueListFilters,
  ): Promise<readonly AdminMosqueSummaryDTO[]> {
    const rows = await prisma.mosque.findMany(buildListMosquesAdminArgs(filters));
    return rows.map(mapAdminMosqueRowToSummaryDTO);
  }

  async listVersionHistories(mosqueId: string): Promise<readonly MosqueVersionHistoryRawRecord[]> {
    const rows = await prisma.mosqueVersionHistory.findMany(
      buildListVersionHistoriesArgs(mosqueId),
    );
    return rows.map(mapVersionHistoryRowToRecord);
  }

  async listRegistrations(status?: string): Promise<readonly PendingRegistrationDTO[]> {
    const rows = await prisma.user.findMany(buildListRegistrationsArgs(status));
    return rows.map(mapPendingRegistrationRowToDTO);
  }

  async listRegistrationsPaginated(
    filters: RegistrationListFilters,
  ): Promise<PaginatedRegistrationsDTO> {
    const { page, pageSize, findManyArgs, countArgs, groupArgs } =
      buildListRegistrationsPaginatedArgs(filters);

    const [rows, total, grouped] = await Promise.all([
      prisma.user.findMany(findManyArgs),
      prisma.user.count(countArgs),
      prisma.user.groupBy(groupArgs),
    ]);

    return mapPaginatedRegistrationsToDTO({
      rows,
      total,
      page,
      pageSize,
      grouped,
    });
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
    const existing = await prisma.user.findUnique(
      buildFindRegistrationDecisionUserArgs(input.userId),
    );
    if (!existing) return null;

    const { userUpdateArgs, auditLogArgs } = buildDecideRegistrationAccountTxArgs({
      userId: input.userId,
      decision: input.decision,
      previousStatus: existing.status,
      mosqueId: existing.mosqueId,
      notes: input.notes,
      audit: input.audit,
    });

    const updated = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.update(userUpdateArgs);
      await tx.auditLog.create(auditLogArgs);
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
