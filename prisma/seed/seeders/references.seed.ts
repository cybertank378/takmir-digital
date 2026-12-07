import { REFERENCE_SEED_ITEMS } from "../data/references";
import { logSeedInfo } from "../lib/logger";

export interface ReferenceSeedClient {
  referenceItem: {
    upsert(args: {
      where: { type_code: { type: string; code: string } };
      update: { label: string; sortOrder: number; isActive: boolean };
      create: {
        type: string;
        code: string;
        label: string;
        sortOrder: number;
        isActive: boolean;
      };
    }): Promise<unknown>;
  };
}

export async function seedReferences(client: ReferenceSeedClient): Promise<number> {
  let count = 0;

  for (const item of REFERENCE_SEED_ITEMS) {
    await client.referenceItem.upsert({
      where: {
        type_code: {
          type: item.type,
          code: item.code,
        },
      },
      update: {
        label: item.label,
        sortOrder: item.sortOrder,
        isActive: true,
      },
      create: {
        type: item.type,
        code: item.code,
        label: item.label,
        sortOrder: item.sortOrder,
        isActive: true,
      },
    });
    count += 1;
  }

  logSeedInfo(`References seeded: ${count} items.`);
  return count;
}
