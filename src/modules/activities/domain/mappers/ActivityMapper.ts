import type { ActivityAssessmentRow } from "@/modules/activities/domain/builders/ActivityQueryBuilder";
import type {
  ActivityAnswerDTO,
  ActivitySectionCode,
} from "@/modules/activities/domain/types/ActivityTypes";

export function toActivityAnswerDTO(
  row: Omit<ActivityAssessmentRow, "sectionCode"> & {
    readonly sectionCode: ActivitySectionCode | string;
  },
): ActivityAnswerDTO {
  return {
    questionCode: row.questionCode,
    sectionCode: row.sectionCode as ActivitySectionCode,
    answer: row.answer,
    notes: row.notes,
    updatedAt: row.updatedAt,
  };
}
