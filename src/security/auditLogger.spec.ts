import { describe, expect, it } from "vitest";
import {
  type AuditLogPersistenceRecord,
  type AuditLogWriter,
  hashIpAddress,
  PrismaAuditLogger,
} from "@/security/auditLogger";

describe("AuditLogger & IP Hashing", () => {
  it("hashes IP address using salted SHA-256 and never returns plaintext IP", () => {
    // Arrange
    const rawIp = "103.21.45.88";
    const salt = "ltmnu-tangerang-test-salt";

    // Act
    const ipHash = hashIpAddress(rawIp, salt);
    const sameIpHash = hashIpAddress("  103.21.45.88  ", salt);
    const differentSaltHash = hashIpAddress(rawIp, "other-salt");

    // Assert
    expect(ipHash).toMatch(/^[a-f0-9]{64}$/);
    expect(ipHash).not.toContain(rawIp);
    expect(ipHash).toBe(sameIpHash);
    expect(ipHash).not.toBe(differentSaltHash);
  });

  it("persists audit log with salted ipHash and omits raw IP address", async () => {
    // Arrange
    const capturedRecords: AuditLogPersistenceRecord[] = [];
    const mockWriter: AuditLogWriter = {
      async create(record: AuditLogPersistenceRecord): Promise<void> {
        capturedRecords.push(record);
      },
    };
    const logger = new PrismaAuditLogger(mockWriter, "test-salt-12345678");

    // Act
    await logger.log({
      action: "AUTH_LOGIN_SUCCESS",
      entityType: "User",
      entityId: "user-123",
      userId: "user-123",
      mosqueId: "mosque-456",
      ipAddress: "192.168.10.25",
      userAgent: "Vitest/1.0",
      metadata: { method: "password" },
    });

    // Assert
    expect(capturedRecords).toHaveLength(1);
    const saved = capturedRecords[0];
    expect(saved).toBeDefined();
    expect(saved?.action).toBe("AUTH_LOGIN_SUCCESS");
    expect(saved?.ipHash).toMatch(/^[a-f0-9]{64}$/);
    expect(saved?.ipHash).not.toContain("192.168.10.25");
    expect(JSON.stringify(saved)).not.toContain("192.168.10.25");
  });

  it("stores null ipHash when ipAddress is absent or blank", async () => {
    // Arrange
    const capturedRecords: AuditLogPersistenceRecord[] = [];
    const mockWriter: AuditLogWriter = {
      async create(record: AuditLogPersistenceRecord): Promise<void> {
        capturedRecords.push(record);
      },
    };
    const logger = new PrismaAuditLogger(mockWriter, "test-salt-12345678");

    // Act
    await logger.log({
      action: "SYSTEM_SEED",
      entityType: "District",
      ipAddress: "   ",
    });
    await logger.log({
      action: "SYSTEM_CHECK",
      entityType: "District",
    });

    // Assert
    expect(capturedRecords[0]?.ipHash).toBeNull();
    expect(capturedRecords[1]?.ipHash).toBeNull();
  });
});
