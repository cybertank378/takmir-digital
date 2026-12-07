import { createHash } from "node:crypto";

export interface AuditLogEntry {
  readonly action: string;
  readonly entityType: string;
  readonly entityId?: string | null;
  readonly userId?: string | null;
  readonly mosqueId?: string | null;
  readonly ipAddress?: string | null;
  readonly userAgent?: string | null;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface AuditLogPersistenceRecord {
  readonly action: string;
  readonly entityType: string;
  readonly entityId: string | null;
  readonly userId: string | null;
  readonly mosqueId: string | null;
  readonly ipHash: string | null;
  readonly userAgent: string | null;
  readonly metadata: Readonly<Record<string, unknown>> | null;
}

export interface AuditLogWriter {
  create(record: AuditLogPersistenceRecord): Promise<void>;
}

export interface AuditLoggerPort {
  log(entry: AuditLogEntry): Promise<void>;
}

/**
 * Hashes client IP addresses with a secret salt using SHA-256 (ISO 27001 A.8.15)
 * so incident correlation works without storing plaintext PII.
 */
export function hashIpAddress(ipAddress: string, salt: string): string {
  const normalizedIp = ipAddress.trim();
  return createHash("sha256").update(`${salt}:${normalizedIp}`, "utf8").digest("hex");
}

export class PrismaAuditLogger implements AuditLoggerPort {
  private readonly writer: AuditLogWriter;
  private readonly ipSalt: string;

  constructor(writer: AuditLogWriter, ipSalt: string) {
    this.writer = writer;
    this.ipSalt = ipSalt;
  }

  async log(entry: AuditLogEntry): Promise<void> {
    const trimmedIp = entry.ipAddress?.trim() ?? "";
    const ipHash = trimmedIp.length > 0 ? hashIpAddress(trimmedIp, this.ipSalt) : null;

    await this.writer.create({
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      userId: entry.userId ?? null,
      mosqueId: entry.mosqueId ?? null,
      ipHash,
      userAgent: entry.userAgent ?? null,
      metadata: entry.metadata ?? null,
    });
  }
}
