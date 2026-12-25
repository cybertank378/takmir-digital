import "dotenv/config";
import { pathToFileURL } from "node:url";
import { createSeedPrismaClient } from "./seed/lib/prisma";
import {
  type ActivityIndicatorSeedClient,
  seedActivityIndicators,
} from "./seed/seeders/activityIndicators.seed";
import {
  type FacilityMasterSeedClient,
  seedFacilityMasters,
} from "./seed/seeders/facilityMasters.seed";
import { type ReferenceSeedClient, seedReferences } from "./seed/seeders/references.seed";
import { type RegionSeedClient, seedRegions } from "./seed/seeders/regions.seed";
import { type SuperAdminSeedClient, seedSuperAdmin } from "./seed/seeders/superAdmin.seed";

export type SeedDatabaseClient = RegionSeedClient &
  ReferenceSeedClient &
  FacilityMasterSeedClient &
  ActivityIndicatorSeedClient &
  SuperAdminSeedClient;

export interface SeedSummary {
  readonly districts: number;
  readonly subDistricts: number;
  readonly references: number;
  readonly facilityMasters: number;
  readonly activityIndicators: number;
  readonly superAdminSeeded: boolean;
}

export async function runSeed(
  client: SeedDatabaseClient,
  env: NodeJS.ProcessEnv = process.env,
): Promise<SeedSummary> {
  const regions = await seedRegions(client);
  const references = await seedReferences(client);
  const facilityMasters = await seedFacilityMasters(client);
  const activityIndicators = await seedActivityIndicators(client);
  const superAdminSeeded = await seedSuperAdmin(client, env);

  return {
    districts: regions.districts,
    subDistricts: regions.subDistricts,
    references,
    facilityMasters,
    activityIndicators,
    superAdminSeeded,
  };
}

const isDirectExecution =
  typeof process.argv[1] === "string" && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectExecution) {
  const prisma = createSeedPrismaClient();
  runSeed(prisma, process.env)
    .then((summary) => {
      console.info("[seed] Completed:", summary);
    })
    .catch((error: unknown) => {
      console.error("[seed] Failed:", error);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
