import type { Prisma } from "@/libs/prisma";
import type { UpsertActivityAnswerRecord } from "@/modules/activities/domain/interfaces/ActivityAssessmentRepositoryPort";
import type { ActivitySectionCode } from "@/modules/activities/domain/types/ActivityTypes";

export interface ActivityQueryFilter {
  readonly mosqueId: string;
  readonly sectionCode?: ActivitySectionCode;
}

export function buildActivityQuery(
  mosqueId: string,
  sectionCode?: ActivitySectionCode,
): ActivityQueryFilter {
  return {
    mosqueId: mosqueId.trim(),
    sectionCode,
  };
}

export const ACTIVITY_ASSESSMENT_SELECT = {
  questionCode: true,
  sectionCode: true,
  answer: true,
  notes: true,
  updatedAt: true,
} as const satisfies Prisma.MosqueActivityAssessmentSelect;

export type ActivityAssessmentRow = Prisma.MosqueActivityAssessmentGetPayload<{
  select: typeof ACTIVITY_ASSESSMENT_SELECT;
}>;

export function buildListActivityAssessmentsArgs(mosqueId: string) {
  return {
    where: { mosqueId },
    select: ACTIVITY_ASSESSMENT_SELECT,
    orderBy: { questionCode: "asc" as const },
  } satisfies Prisma.MosqueActivityAssessmentFindManyArgs;
}

export function buildUpsertActivityAssessmentArgs(
  mosqueId: string,
  record: UpsertActivityAnswerRecord,
) {
  return {
    where: {
      mosqueId_questionCode: {
        mosqueId,
        questionCode: record.questionCode,
      },
    },
    update: {
      sectionCode: record.sectionCode,
      answer: record.answer,
      notes: record.notes,
    },
    create: {
      mosqueId,
      sectionCode: record.sectionCode,
      questionCode: record.questionCode,
      answer: record.answer,
      notes: record.notes,
    },
  } satisfies Prisma.MosqueActivityAssessmentUpsertArgs;
}
