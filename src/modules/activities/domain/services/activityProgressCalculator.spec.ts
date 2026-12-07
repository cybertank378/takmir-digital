import { describe, expect, it } from "vitest";
import { ACTIVITY_QUESTIONS } from "@/modules/activities/domain/constants/activityCatalog";
import { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type { ActivityAnswerDTO } from "@/modules/activities/domain/types/ActivityTypes";

describe("calculateActivityProgress", () => {
  it("reports 28 total questions and 0% when empty", () => {
    // Arrange & Act
    const summary = calculateActivityProgress([]);

    // Assert
    expect(ACTIVITY_QUESTIONS).toHaveLength(28);
    expect(summary.totalQuestions).toBe(28);
    expect(summary.answeredCount).toBe(0);
    expect(summary.percentage).toBe(0);
    expect(summary.sections).toHaveLength(7);
    expect(summary.sections.every((s) => !s.isComplete)).toBe(true);
  });

  it("computes exact rounded percentage, yes/no counts, and section completion", () => {
    // Arrange — complete Bidang A (A1, A2, A3) + partial Bidang B (B1)
    const now = new Date();
    const answers: ActivityAnswerDTO[] = [
      { questionCode: "A1", sectionCode: "A", answer: true, notes: null, updatedAt: now },
      { questionCode: "A2", sectionCode: "A", answer: true, notes: null, updatedAt: now },
      { questionCode: "A3", sectionCode: "A", answer: false, notes: null, updatedAt: now },
      { questionCode: "B1", sectionCode: "B", answer: true, notes: null, updatedAt: now },
    ];

    // Act
    const summary = calculateActivityProgress(answers);
    const sectionA = summary.sections.find((s) => s.sectionCode === "A");
    const sectionB = summary.sections.find((s) => s.sectionCode === "B");

    // Assert (4 / 28 = 14.28% -> 14%)
    expect(summary.answeredCount).toBe(4);
    expect(summary.yesCount).toBe(3);
    expect(summary.noCount).toBe(1);
    expect(summary.percentage).toBe(14);
    expect(sectionA?.isComplete).toBe(true);
    expect(sectionA?.answeredCount).toBe(3);
    expect(sectionB?.isComplete).toBe(false);
    expect(sectionB?.answeredCount).toBe(1);
  });
});
