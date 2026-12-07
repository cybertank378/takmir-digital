import {
  ACTIVITY_QUESTIONS,
  ACTIVITY_SECTIONS,
} from "@/modules/activities/domain/constants/activityCatalog";
import type {
  ActivityAnswerDTO,
  ActivityProgressSummaryDTO,
  SectionProgressDTO,
} from "@/modules/activities/domain/types/ActivityTypes";

export function calculateActivityProgress(
  answers: readonly ActivityAnswerDTO[],
): ActivityProgressSummaryDTO {
  const answerMap = new Map<string, ActivityAnswerDTO>();
  for (const ans of answers) {
    answerMap.set(ans.questionCode, ans);
  }

  let totalAnswered = 0;
  let totalYes = 0;
  let totalNo = 0;

  const sections: SectionProgressDTO[] = ACTIVITY_SECTIONS.map((section) => {
    const sectionQuestions = ACTIVITY_QUESTIONS.filter((q) => q.sectionCode === section.code);

    let answeredCount = 0;
    let yesCount = 0;
    let noCount = 0;

    for (const q of sectionQuestions) {
      const answer = answerMap.get(q.questionCode);
      if (answer) {
        answeredCount += 1;
        if (answer.answer) {
          yesCount += 1;
        } else {
          noCount += 1;
        }
      }
    }

    totalAnswered += answeredCount;
    totalYes += yesCount;
    totalNo += noCount;

    return {
      sectionCode: section.code,
      title: section.title,
      totalCount: sectionQuestions.length,
      answeredCount,
      yesCount,
      noCount,
      isComplete: sectionQuestions.length > 0 && answeredCount === sectionQuestions.length,
    };
  });

  const totalQuestions = ACTIVITY_QUESTIONS.length;
  const percentage = totalQuestions > 0 ? Math.round((totalAnswered / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    answeredCount: totalAnswered,
    yesCount: totalYes,
    noCount: totalNo,
    percentage,
    sections,
  };
}
