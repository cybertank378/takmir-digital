import { prisma } from "@/libs/prisma";
import type { AuditLogPersistenceRecord, AuditLogWriter } from "@/security/auditLogger";

export class PrismaAuditLogRepository implements AuditLogWriter {
  async create(record: AuditLogPersistenceRecord): Promise<void> {
    await prisma.auditLog.create({
      data: {
        action: record.action,
        entityType: record.entityType,
        entityId: record.entityId,
        userId: record.userId,
        mosqueId: record.mosqueId,
        ipHash: record.ipHash,
        userAgent: record.userAgent,
        metadata: record.metadata ? (record.metadata as object) : undefined,
      },
    });
  }
}
