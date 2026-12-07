import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  CreateAuthTokenInput,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { DomainAuthTokenType } from "@/modules/auth/domain/types/AuthTypes";

export class PrismaAuthTokenRepository implements AuthTokenRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async findLatestActiveByUserAndType(
    userId: string,
    type: DomainAuthTokenType,
  ): Promise<AuthTokenEntity | null> {
    const row = await this.db.authToken.findFirst({
      where: {
        userId,
        type,
        consumedAt: null,
      },
      orderBy: { createdAt: "desc" },
    });

    if (!row) {
      return null;
    }

    return AuthTokenEntity.reconstitute(row.id, {
      userId: row.userId,
      type: row.type,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      attempts: row.attempts,
      lockUntil: row.lockUntil,
      consumedAt: row.consumedAt,
      createdAt: row.createdAt,
    });
  }

  async create(input: CreateAuthTokenInput): Promise<AuthTokenEntity> {
    const row = await this.db.authToken.create({
      data: {
        userId: input.userId,
        type: input.type,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });

    return AuthTokenEntity.reconstitute(row.id, {
      userId: row.userId,
      type: row.type,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      attempts: row.attempts,
      lockUntil: row.lockUntil,
      consumedAt: row.consumedAt,
      createdAt: row.createdAt,
    });
  }

  async update(token: AuthTokenEntity): Promise<AuthTokenEntity> {
    const row = await this.db.authToken.update({
      where: { id: token.id },
      data: {
        attempts: token.attempts,
        lockUntil: token.lockUntil,
        consumedAt: token.consumedAt,
      },
    });

    return AuthTokenEntity.reconstitute(row.id, {
      userId: row.userId,
      type: row.type,
      tokenHash: row.tokenHash,
      expiresAt: row.expiresAt,
      attempts: row.attempts,
      lockUntil: row.lockUntil,
      consumedAt: row.consumedAt,
      createdAt: row.createdAt,
    });
  }

  async invalidateExisting(userId: string, type: DomainAuthTokenType): Promise<void> {
    await this.db.authToken.updateMany({
      where: {
        userId,
        type,
        consumedAt: null,
      },
      data: {
        consumedAt: new Date(),
      },
    });
  }
}
