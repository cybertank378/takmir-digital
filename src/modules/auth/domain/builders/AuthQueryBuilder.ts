import {
  AccountStatus,
  AuthTokenType,
  DataCompletionStatus,
  PublicationStatus,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";
import type { AuthTokenEntity } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  CreateAuthTokenInput,
  RegistrationTransactionInput,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { DomainAuthTokenType } from "@/modules/auth/domain/types/AuthTypes";

export interface AuthIdentifierQuery {
  readonly normalizedIdentifier: string;
}

export function buildAuthIdentifierQuery(identifier: string): AuthIdentifierQuery {
  return {
    normalizedIdentifier: identifier.trim().toLowerCase(),
  };
}

export type AuthTokenRow = Prisma.AuthTokenGetPayload<Record<string, never>>;
export type AuthRegistrationUserRow = Prisma.UserGetPayload<Record<string, never>>;

export function buildFindLatestActiveAuthTokenArgs(userId: string, type: DomainAuthTokenType) {
  return {
    where: {
      userId,
      type,
      consumedAt: null,
    },
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.AuthTokenFindFirstArgs;
}

export function buildCreateAuthTokenArgs(input: CreateAuthTokenInput) {
  return {
    data: {
      userId: input.userId,
      type: input.type,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
    },
  } satisfies Prisma.AuthTokenCreateArgs;
}

export function buildUpdateAuthTokenArgs(token: AuthTokenEntity) {
  return {
    where: { id: token.id },
    data: {
      attempts: token.attempts,
      lockUntil: token.lockUntil,
      consumedAt: token.consumedAt,
    },
  } satisfies Prisma.AuthTokenUpdateArgs;
}

export function buildInvalidateAuthTokensArgs(
  userId: string,
  type: DomainAuthTokenType,
  consumedAt: Date = new Date(),
) {
  return {
    where: {
      userId,
      type,
      consumedAt: null,
    },
    data: {
      consumedAt,
    },
  } satisfies Prisma.AuthTokenUpdateManyArgs;
}

export function buildRegionCountArgs(districtCode: string, subDistrictCode: string) {
  return {
    where: {
      code: subDistrictCode,
      districtCode,
    },
  } satisfies Prisma.SubDistrictCountArgs;
}

export function buildFindMosqueIdByLtmnuCodeArgs(ltmnuCode: string) {
  return {
    where: { ltmnuCode },
    select: { id: true },
  } satisfies Prisma.MosqueFindUniqueArgs;
}

export function buildCreateRegistrationMosqueArgs(
  ltmnuCode: string,
  mosque: RegistrationTransactionInput["mosque"],
) {
  return {
    data: {
      ltmnuCode,
      name: mosque.name,
      type: mosque.type,
      districtCode: mosque.districtCode,
      subDistrictCode: mosque.subDistrictCode,
      fullAddress: mosque.fullAddress,
      verificationStatus: VerificationStatus.BELUM_MENGISI,
      publicationStatus: PublicationStatus.BELUM_DIAJUKAN,
      dataCompletionStatus: DataCompletionStatus.BELUM_MENGISI,
    },
  } satisfies Prisma.MosqueCreateArgs;
}

export function buildCreateRegistrationUserArgs(
  user: RegistrationTransactionInput["user"],
  mosqueId: string,
) {
  return {
    data: {
      name: user.name,
      email: user.email,
      username: user.username,
      phone: user.phone,
      passwordHash: user.passwordHash,
      role: UserRole.PENGURUS_MASJID,
      status: AccountStatus.MENUNGGU_VERIFIKASI_EMAIL,
      mosqueId,
    },
  } satisfies Prisma.UserCreateArgs;
}

export function buildCreateEmailVerificationTokenArgs(
  userId: string,
  token: RegistrationTransactionInput["token"],
) {
  return {
    data: {
      userId,
      type: AuthTokenType.EMAIL_VERIFICATION,
      tokenHash: token.tokenHash,
      expiresAt: token.expiresAt,
    },
  } satisfies Prisma.AuthTokenCreateArgs;
}
