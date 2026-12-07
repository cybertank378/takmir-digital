import { KOTA_TANGERANG_DISTRICTS } from "../data/regions";
import { logSeedInfo } from "../lib/logger";

export interface RegionSeedClient {
  district: {
    upsert(args: {
      where: { code: string };
      update: { name: string };
      create: { code: string; name: string };
    }): Promise<unknown>;
  };
  subDistrict: {
    upsert(args: {
      where: { code: string };
      update: { name: string; districtCode: string };
      create: { code: string; name: string; districtCode: string };
    }): Promise<unknown>;
  };
}

export async function seedRegions(
  client: RegionSeedClient,
): Promise<{ districts: number; subDistricts: number }> {
  let districtCount = 0;
  let subDistrictCount = 0;

  for (const district of KOTA_TANGERANG_DISTRICTS) {
    await client.district.upsert({
      where: { code: district.code },
      update: { name: district.name },
      create: { code: district.code, name: district.name },
    });
    districtCount += 1;

    for (const subDistrict of district.subDistricts) {
      await client.subDistrict.upsert({
        where: { code: subDistrict.code },
        update: { name: subDistrict.name, districtCode: district.code },
        create: {
          code: subDistrict.code,
          name: subDistrict.name,
          districtCode: district.code,
        },
      });
      subDistrictCount += 1;
    }
  }

  logSeedInfo(`Regions seeded: ${districtCount} districts, ${subDistrictCount} sub-districts.`);

  return { districts: districtCount, subDistricts: subDistrictCount };
}
