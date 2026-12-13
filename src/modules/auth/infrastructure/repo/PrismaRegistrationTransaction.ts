import type { PrismaClient } from "@prisma/client";
import {
  AccountStatus,
  AuthTokenType,
  DataCompletionStatus,
  PublicationStatus,
  UserRole,
  VerificationStatus,
} from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import type {
  RegistrationTransactionInput,
  RegistrationTransactionPort,
  RegistrationTransactionResult,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { formatLtmnuRegistrationCode } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";
import { UserEntity } from "@/modules/users/domain/entities/UserEntity";

export class PrismaRegistrationTransaction implements RegistrationTransactionPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async execute(input: RegistrationTransactionInput): Promise<RegistrationTransactionResult> {
    return this.db.$transaction(async (tx) => {
      let nextSequence = (await tx.mosque.count()) + 1;
      let ltmnuCode = formatLtmnuRegistrationCode({
        type: input.mosque.type,
        tier: "T1",
        districtCode: input.mosque.districtCode,
        subDistrictCode: input.mosque.subDistrictCode,
        sequence: nextSequence,
      });

      while (await tx.mosque.findUnique({ where: { ltmnuCode }, select: { id: true } })) {
        nextSequence += 1;
        ltmnuCode = formatLtmnuRegistrationCode({
          type: input.mosque.type,
          tier: "T1",
          districtCode: input.mosque.districtCode,
          subDistrictCode: input.mosque.subDistrictCode,
          sequence: nextSequence,
        });
      }

      const mosque = await tx.mosque.create({
        data: {
          ltmnuCode,
          name: input.mosque.name,
          type: input.mosque.type,
          districtCode: input.mosque.districtCode,
          subDistrictCode: input.mosque.subDistrictCode,
          fullAddress: input.mosque.fullAddress,
          verificationStatus: VerificationStatus.BELUM_MENGISI,
          publicationStatus: PublicationStatus.BELUM_DIAJUKAN,
          dataCompletionStatus: DataCompletionStatus.BELUM_MENGISI,
        },
      });

      const userRow = await tx.user.create({
        data: {
          name: input.user.name,
          email: input.user.email,
          username: input.user.username,
          phone: input.user.phone,
          passwordHash: input.user.passwordHash,
          role: UserRole.PENGURUS_MASJID,
          status: AccountStatus.MENUNGGU_VERIFIKASI_EMAIL,
          mosqueId: mosque.id,
        },
      });

      await tx.authToken.create({
        data: {
          userId: userRow.id,
          type: AuthTokenType.EMAIL_VERIFICATION,
          tokenHash: input.token.tokenHash,
          expiresAt: input.token.expiresAt,
        },
      });

      const user = UserEntity.reconstitute(userRow.id, {
        name: userRow.name,
        email: userRow.email,
        username: userRow.username,
        phone: userRow.phone,
        passwordHash: userRow.passwordHash,
        role: userRow.role,
        status: userRow.status,
        sessionVersion: userRow.sessionVersion,
        mosqueId: userRow.mosqueId,
        mosqueName: mosque.name,
        emailVerifiedAt: userRow.emailVerifiedAt,
        lastLoginAt: userRow.lastLoginAt,
        createdAt: userRow.createdAt,
        updatedAt: userRow.updatedAt,
      });

      return {
        user,
        mosqueId: mosque.id,
        ltmnuCode: mosque.ltmnuCode,
      };
    });
  }
}
