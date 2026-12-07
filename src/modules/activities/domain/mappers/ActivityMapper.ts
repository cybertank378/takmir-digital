import type {
  ActivityAnswerDTO,
  ActivitySectionCode,
} from "@/modules/activities/domain/types/ActivityTypes";

export function toActivityAnswerDTO(row: {
  readonly questionCode: string;
  readonly sectionCode: ActivitySectionCode;
  readonly answer: boolean;
  readonly notes: string | null;
  readonly updatedAt: Date;
}): ActivityAnswerDTO {
  return {
    questionCode: row.questionCode,
    sectionCode: row.sectionCode,
    answer: row.answer,
    notes: row.notes,
    updatedAt: row.updatedAt,
  };
}
