import { prisma } from "@/libs/prisma";
import {
  buildListActivityAssessmentsArgs,
  buildUpsertActivityAssessmentArgs,
} from "@/modules/activities/domain/builders/ActivityQueryBuilder";
import type {
  ActivityAssessmentRepositoryPort,
  UpsertActivityAnswerRecord,
} from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import { toActivityAnswerDTO } from "@/modules/activities/domain/mappers/ActivityMapper";
import type { ActivityAnswerDTO } from "@/modules/activities/domain/types/ActivityTypes";

export class PrismaActivityAssessmentRepository implements ActivityAssessmentRepositoryPort {
  async listByMosque(mosqueId: string): Promise<readonly ActivityAnswerDTO[]> {
    const rows = await prisma.mosqueActivityAssessment.findMany(
      buildListActivityAssessmentsArgs(mosqueId),
    );

    return rows.map(toActivityAnswerDTO);
  }

  async upsertMany(
    mosqueId: string,
    records: readonly UpsertActivityAnswerRecord[],
  ): Promise<void> {
    await prisma.$transaction(async (tx) => {
      for (const rec of records) {
        await tx.mosqueActivityAssessment.upsert(buildUpsertActivityAssessmentArgs(mosqueId, rec));
      }
    });
  }
}
