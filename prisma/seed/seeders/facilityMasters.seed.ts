import { FACILITY_MASTER_SEED_ITEMS } from "../data/facilityMasters";
import { logSeedInfo } from "../lib/logger";

export interface FacilityMasterSeedClient {
  facilityMaster: {
    upsert(args: {
      where: { code: string };
      update: {
        category: string;
        name: string;
        defaultUnit: string;
        sortOrder: number;
        isActive: boolean;
      };
      create: {
        code: string;
        category: string;
        name: string;
        defaultUnit: string;
        sortOrder: number;
        isActive: boolean;
      };
    }): Promise<unknown>;
  };
}

export async function seedFacilityMasters(client: FacilityMasterSeedClient): Promise<number> {
  let count = 0;

  for (const item of FACILITY_MASTER_SEED_ITEMS) {
    await client.facilityMaster.upsert({
      where: { code: item.code },
      update: {
        category: item.category,
        name: item.name,
        defaultUnit: item.defaultUnit,
        sortOrder: item.sortOrder,
        isActive: true,
      },
      create: {
        code: item.code,
        category: item.category,
        name: item.name,
        defaultUnit: item.defaultUnit,
        sortOrder: item.sortOrder,
        isActive: true,
      },
    });
    count += 1;
  }

  logSeedInfo(`Facility masters seeded: ${count} items.`);
  return count;
}
