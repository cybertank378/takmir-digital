import type { PrismaClient } from "@prisma/client";
import { prisma } from "@/libs/prisma";
import type {
  ActivityAssessmentRepositoryPort,
  UpsertActivityAnswerRecord,
} from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import type {
  ActivityAnswerDTO,
  ActivitySectionCode,
} from "@/modules/activities/domain/types/ActivityTypes";

export class PrismaActivityAssessmentRepository implements ActivityAssessmentRepositoryPort {
  constructor(private readonly db: PrismaClient = prisma) {}

  async listByMosque(mosqueId: string): Promise<readonly ActivityAnswerDTO[]> {
    const rows = await this.db.mosqueActivityAssessment.findMany({
      where: { mosqueId },
      select: {
        questionCode: true,
        sectionCode: true,
        answer: true,
        notes: true,
        updatedAt: true,
      },
      orderBy: { questionCode: "asc" },
    });

    return rows.map((row) => ({
      questionCode: row.questionCode,
      sectionCode: row.sectionCode as ActivitySectionCode,
      answer: row.answer,
      notes: row.notes,
      updatedAt: row.updatedAt,
    }));
  }

  async upsertMany(
    mosqueId: string,
    records: readonly UpsertActivityAnswerRecord[],
  ): Promise<void> {
    await this.db.$transaction(async (tx) => {
      for (const rec of records) {
        await tx.mosqueActivityAssessment.upsert({
          where: {
            mosqueId_questionCode: {
              mosqueId,
              questionCode: rec.questionCode,
            },
          },
          update: {
            sectionCode: rec.sectionCode,
            answer: rec.answer,
            notes: rec.notes,
          },
          create: {
            mosqueId,
            sectionCode: rec.sectionCode,
            questionCode: rec.questionCode,
            answer: rec.answer,
            notes: rec.notes,
          },
        });
      }
    });
  }
}
