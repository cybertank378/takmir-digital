import type {
  ActivityAnswerDTO,
  ActivitySectionCode,
} from "@/modules/activities/domain/types/ActivityTypes";

export interface UpsertActivityAnswerRecord {
  readonly sectionCode: ActivitySectionCode;
  readonly questionCode: string;
  readonly answer: boolean;
  readonly notes: string | null;
}

export interface ActivityAssessmentRepositoryPort {
  listByMosque(mosqueId: string): Promise<readonly ActivityAnswerDTO[]>;
  upsertMany(mosqueId: string, records: readonly UpsertActivityAnswerRecord[]): Promise<void>;
}
