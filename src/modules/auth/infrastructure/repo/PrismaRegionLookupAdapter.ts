import { prisma } from "@/libs/prisma";
import { buildRegionCountArgs } from "@/modules/auth/domain/builders/AuthQueryBuilder";
import type { RegionLookupPort } from "@/modules/auth/domain/interfaces/AuthPorts";

export class PrismaRegionLookupAdapter implements RegionLookupPort {
  async existsDistrictAndSubDistrict(
    districtCode: string,
    subDistrictCode: string,
  ): Promise<boolean> {
    const count = await prisma.subDistrict.count(
      buildRegionCountArgs(districtCode, subDistrictCode),
    );
    return count > 0;
  }
}
