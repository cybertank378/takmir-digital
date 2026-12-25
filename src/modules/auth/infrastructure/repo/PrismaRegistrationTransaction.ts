import { prisma } from "@/libs/prisma";
import {
  buildCreateEmailVerificationTokenArgs,
  buildCreateRegistrationMosqueArgs,
  buildCreateRegistrationUserArgs,
  buildFindMosqueIdByLtmnuCodeArgs,
} from "@/modules/auth/domain/builders/AuthQueryBuilder";
import type {
  RegistrationTransactionInput,
  RegistrationTransactionPort,
  RegistrationTransactionResult,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import { mapRegistrationUserRowToEntity } from "@/modules/auth/domain/mappers/AuthMapper";
import { formatLtmnuRegistrationCode } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

export class PrismaRegistrationTransaction implements RegistrationTransactionPort {
  async execute(input: RegistrationTransactionInput): Promise<RegistrationTransactionResult> {
    return prisma.$transaction(async (tx) => {
      let nextSequence = (await tx.mosque.count()) + 1;
      let ltmnuCode = formatLtmnuRegistrationCode({
        type: input.mosque.type,
        tier: "T1",
        districtCode: input.mosque.districtCode,
        subDistrictCode: input.mosque.subDistrictCode,
        sequence: nextSequence,
      });

      while (await tx.mosque.findUnique(buildFindMosqueIdByLtmnuCodeArgs(ltmnuCode))) {
        nextSequence += 1;
        ltmnuCode = formatLtmnuRegistrationCode({
          type: input.mosque.type,
          tier: "T1",
          districtCode: input.mosque.districtCode,
          subDistrictCode: input.mosque.subDistrictCode,
          sequence: nextSequence,
        });
      }

      const mosque = await tx.mosque.create(
        buildCreateRegistrationMosqueArgs(ltmnuCode, input.mosque),
      );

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
