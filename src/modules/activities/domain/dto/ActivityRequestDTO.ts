import type { ActivitySectionCode } from "@/modules/activities/domain/types/ActivityTypes";

export interface ActivityAnswerItemRequestDTO {
  readonly questionCode: string;
  readonly answer: boolean;
  readonly notes: string | null;
}

export interface SaveActivitySectionRequestDTO {
  readonly mosqueId?: string | null;
  readonly sectionCode: ActivitySectionCode;
  readonly answers: readonly ActivityAnswerItemRequestDTO[];
}
