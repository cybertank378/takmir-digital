export type ActivitySectionCode = "A" | "B" | "C" | "D" | "E" | "F" | "G";

export interface ActivitySectionDefinition {
  readonly code: ActivitySectionCode;
  readonly title: string;
  readonly description: string;
}

export interface ActivityQuestionDefinition {
  readonly sectionCode: ActivitySectionCode;
  readonly questionCode: string;
  readonly label: string;
  readonly sortOrder: number;
}

export interface ActivityAnswerDTO {
  readonly questionCode: string;
  readonly sectionCode: ActivitySectionCode;
  readonly answer: boolean;
  readonly notes: string | null;
  readonly updatedAt: Date;
}

export interface SectionProgressDTO {
  readonly sectionCode: ActivitySectionCode;
  readonly title: string;
  readonly totalCount: number;
  readonly answeredCount: number;
  readonly yesCount: number;
  readonly noCount: number;
  readonly isComplete: boolean;
}

export interface ActivityProgressSummaryDTO {
  readonly totalQuestions: number;
  readonly answeredCount: number;
  readonly yesCount: number;
  readonly noCount: number;
  readonly percentage: number;
  readonly sections: readonly SectionProgressDTO[];
}

export interface MosqueActivityAssessmentDTO {
  readonly mosqueId: string;
  readonly answers: readonly ActivityAnswerDTO[];
  readonly progress: ActivityProgressSummaryDTO;
}

export interface SaveActivityAnswerInput {
  readonly questionCode: string;
  readonly answer: boolean;
  readonly notes?: string | null;
}

export interface SaveActivitySectionInput {
  readonly mosqueId: string;
  readonly sectionCode?: ActivitySectionCode;
  readonly answers: readonly SaveActivityAnswerInput[];
}
