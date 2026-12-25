import { ACTIVITY_INDICATORS } from "../data/activityIndicators";

export interface ActivityIndicatorSeedClient {
  readonly activityIndicator: {
    upsert(args: {
      where: { questionCode: string };
      update: {
        sectionCode: string;
        sectionTitle: string;
        label: string;
        sortOrder: number;
      };
      create: {
        sectionCode: string;
        sectionTitle: string;
        questionCode: string;
        label: string;
        sortOrder: number;
        isActive: boolean;
      };
    }): Promise<unknown>;
  };
}

export async function seedActivityIndicators(client: ActivityIndicatorSeedClient): Promise<number> {
  for (const item of ACTIVITY_INDICATORS) {
    await client.activityIndicator.upsert({
      where: { questionCode: item.questionCode },
      update: {
        sectionCode: item.sectionCode,
        sectionTitle: item.sectionTitle,
        label: item.label,
        sortOrder: item.sortOrder,
      },
      create: {
        sectionCode: item.sectionCode,
        sectionTitle: item.sectionTitle,
        questionCode: item.questionCode,
        label: item.label,
        sortOrder: item.sortOrder,
        isActive: true,
      },
    });
  }

  console.info(`[seed] Activity indicators seeded: ${ACTIVITY_INDICATORS.length} items.`);
  return ACTIVITY_INDICATORS.length;
}
