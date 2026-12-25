import { prisma } from "@/libs/prisma";
import {
  buildCreateAuthTokenArgs,
  buildFindLatestActiveAuthTokenArgs,
  buildInvalidateAuthTokensArgs,
  buildUpdateAuthTokenArgs,
} from "@/modules/auth/domain/builders/AuthQueryBuilder";
import type { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  CreateAuthTokenInput,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { mapAuthTokenRowToEntity } from "@/modules/auth/domain/mappers/AuthMapper";
import type { DomainAuthTokenType } from "@/modules/auth/domain/types/AuthTypes";

export class PrismaAuthTokenRepository implements AuthTokenRepositoryPort {
  async findLatestActiveByUserAndType(
    userId: string,
    type: DomainAuthTokenType,
  ): Promise<AuthTokenEntity | null> {
    const row = await prisma.authToken.findFirst(buildFindLatestActiveAuthTokenArgs(userId, type));
    return row ? mapAuthTokenRowToEntity(row) : null;
  }

  async create(input: CreateAuthTokenInput): Promise<AuthTokenEntity> {
    const row = await prisma.authToken.create(buildCreateAuthTokenArgs(input));
    return mapAuthTokenRowToEntity(row);
  }

  async update(token: AuthTokenEntity): Promise<AuthTokenEntity> {
    const row = await prisma.authToken.update(buildUpdateAuthTokenArgs(token));
    return mapAuthTokenRowToEntity(row);
  }

  async invalidateExisting(userId: string, type: DomainAuthTokenType): Promise<void> {
    await prisma.authToken.updateMany(buildInvalidateAuthTokensArgs(userId, type));
  }
}
