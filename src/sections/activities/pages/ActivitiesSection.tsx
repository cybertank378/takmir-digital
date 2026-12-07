import type { MosqueActivityAssessmentDTO } from "@/modules/activities/domain/types/ActivityTypes";
import { ActivityQuestionnaireView } from "@/sections/activities/organisms/ActivityQuestionnaireView";

interface ActivitiesSectionProps {
  readonly initialAssessment: MosqueActivityAssessmentDTO;
}

export function ActivitiesSection({ initialAssessment }: ActivitiesSectionProps) {
  return <ActivityQuestionnaireView initialAssessment={initialAssessment} />;
}
