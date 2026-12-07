import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import type { RegionLookupPort } from "@/modules/auth/domain/interfaces/AuthPorts";

export class PrismaRegionLookupAdapter implements RegionLookupPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async existsDistrictAndSubDistrict(
    districtCode: string,
    subDistrictCode: string,
  ): Promise<boolean> {
    const count = await this.db.subDistrict.count({
      where: {
        code: subDistrictCode,
        districtCode,
      },
    });
    return count > 0;
  }
}
