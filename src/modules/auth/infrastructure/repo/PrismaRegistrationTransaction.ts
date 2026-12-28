import { prisma } from "@/libs/prisma";
import {
  buildCreateEmailVerificationTokenArgs,
  buildCreateRegistrationMosqueArgs,
  buildCreateRegistrationUserArgs,
} from "@/modules/auth/domain/builders/AuthQueryBuilder";
import type {
  RegistrationTransactionInput,
  RegistrationTransactionPort,
  RegistrationTransactionResult,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { mapRegistrationUserRowToEntity } from "@/modules/auth/domain/mappers/AuthMapper";

export class PrismaRegistrationTransaction implements RegistrationTransactionPort {
  async execute(input: RegistrationTransactionInput): Promise<RegistrationTransactionResult> {
    return prisma.$transaction(async (tx) => {
      const mosque = await tx.mosque.create(buildCreateRegistrationMosqueArgs(input.mosque));

      const userRow = await tx.user.create(buildCreateRegistrationUserArgs(input.user, mosque.id));

      await tx.authToken.create(buildCreateEmailVerificationTokenArgs(userRow.id, input.token));

      const user = mapRegistrationUserRowToEntity(userRow, mosque.name);

      return {
        user,
        mosqueId: mosque.id,
        ltmnuCode: mosque.ltmnuCode,
      };
    });
  }
}
