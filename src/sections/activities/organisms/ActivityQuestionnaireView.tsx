"use client";

import { useCallback, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import {
  ACTIVITY_QUESTIONS,
  ACTIVITY_SECTIONS,
} from "@/modules/activities/domain/constants/activityCatalog";
import { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type {
  ActivityAnswerDTO,
  ActivitySectionCode,
  MosqueActivityAssessmentDTO,
} from "@/modules/activities/domain/types/ActivityTypes";
import { useActivitiesApi } from "@/modules/activities/presentation/hooks/useActivitiesApi";
import { ActivitiesHeroView } from "@/sections/activities/molecules/ActivitiesHeroView";
import {
  ActivityQuestionsGrid,
  type YesNoValue,
} from "@/sections/activities/molecules/ActivityQuestionsGrid";
import { ActivitySectionTabs } from "@/sections/activities/molecules/ActivitySectionTabs";
import Badge from "@/shared-ui/components/Badge";
import Card from "@/shared-ui/components/Card";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";

interface ActivityQuestionnaireViewProps {
  readonly initialAssessment: MosqueActivityAssessmentDTO;
}

export function ActivityQuestionnaireView({ initialAssessment }: ActivityQuestionnaireViewProps) {
  const activitiesApi = useActivitiesApi();
  const [activeSection, setActiveSection] = useState<ActivitySectionCode>("A");
  const [savedAnswersMap, setSavedAnswersMap] = useState<Readonly<Record<string, boolean>>>(() => {
    const map: Record<string, boolean> = {};
    for (const item of initialAssessment.answers) {
      map[item.questionCode] = item.answer;
    }
    return map;
  });
  const [answersMap, setAnswersMap] = useState<Readonly<Record<string, boolean>>>(savedAnswersMap);

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const liveProgress = useMemo(() => {
    const now = new Date();
    const list: ActivityAnswerDTO[] = Object.entries(answersMap).map(([questionCode, answer]) => ({
      questionCode,
      sectionCode: (questionCode[0] ?? "A") as ActivitySectionCode,
      answer,
      notes: null,
      updatedAt: now,
    }));
    return calculateActivityProgress(list);
  }, [answersMap]);

  const currentSectionDef = ACTIVITY_SECTIONS.find((s) => s.code === activeSection);
  const currentQuestions = useMemo(
    () => ACTIVITY_QUESTIONS.filter((q) => q.sectionCode === activeSection),
    [activeSection],
  );

  const sectionIndex = ACTIVITY_SECTIONS.findIndex((s) => s.code === activeSection);
  const isLastSection = sectionIndex === ACTIVITY_SECTIONS.length - 1;

  const sectionInitialValues = useMemo<Readonly<Record<string, boolean>>>(() => {
    const subset: Record<string, boolean> = {};
    for (const q of currentQuestions) {
      const val = savedAnswersMap[q.questionCode];
      if (typeof val === "boolean") {
        subset[q.questionCode] = val;
      }
    }
    return subset;
  }, [currentQuestions, savedAnswersMap]);

  const sectionDraftValues = useMemo<Readonly<Record<string, boolean>>>(() => {
    const subset: Record<string, boolean> = {};
    for (const q of currentQuestions) {
      const val = answersMap[q.questionCode];
      if (typeof val === "boolean") {
        subset[q.questionCode] = val;
      }
    }
    return subset;
  }, [currentQuestions, answersMap]);

  const handleRestoreSectionDraft = useCallback(
    (restored: Readonly<Record<string, boolean>>) => {
      setAnswersMap((prev) => {
        const next = { ...prev };
        for (const q of currentQuestions) {
          const restoredVal = restored[q.questionCode];
          if (typeof restoredVal === "boolean") {
            next[q.questionCode] = restoredVal;
          } else {
            delete next[q.questionCode];
          }
        }
        return next;
      });
    },
    [currentQuestions],
  );

  const sectionDraft = useFormDraft({
    formKey: `activities-section-${activeSection}`,
    mosqueId: initialAssessment.mosqueId,
    values: sectionDraftValues,
    initialValues: sectionInitialValues,
    onRestore: handleRestoreSectionDraft,
  });

  const handleAnswerChange = (questionCode: string, nextValues: YesNoValue[]) => {
    const latest = nextValues[nextValues.length - 1];

    if (!latest) {
      setAnswersMap((prev) => {
        const next = { ...prev };
        delete next[questionCode];
        return next;
      });
      return;
    }

    setAnswersMap((prev) => ({
      ...prev,
      [questionCode]: latest === "YES",
    }));
  };

  const saveCurrentSection = async (advanceNext: boolean) => {
    const sectionPayload = currentQuestions
      .map((q) => {
        const answer = answersMap[q.questionCode];
        if (typeof answer !== "boolean") return null;
        return {
          questionCode: q.questionCode,
          answer,
          notes: null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (sectionPayload.length === 0) {
      if (advanceNext && !isLastSection) {
        const nextSection = ACTIVITY_SECTIONS[sectionIndex + 1];
        if (nextSection) setActiveSection(nextSection.code);
      } else {
        setFeedback({
          ok: false,
          text: "Pilih jawaban Ya atau Tidak pada minimal satu indikator sebelum menyimpan.",
        });
      }
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      const result = await activitiesApi.saveSection({
        mosqueId: initialAssessment.mosqueId,
        sectionCode: activeSection,
        answers: sectionPayload,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal menyimpan asesmen kegiatan.",
        });
        return;
      }

      await sectionDraft.clearDraft();
      setSavedAnswersMap((prev) => {
        const next = { ...prev };
        for (const q of currentQuestions) {
          const val = answersMap[q.questionCode];
          if (typeof val === "boolean") {
            next[q.questionCode] = val;
          } else {
            delete next[q.questionCode];
          }
        }
        return next;
      });

      setFeedback({
        ok: true,
        text: isLastSection
          ? `Jawaban Bidang ${activeSection} disimpan dan asesmen siap diajukan untuk verifikasi.`
          : `Jawaban Bidang ${activeSection} berhasil disimpan.`,
      });

      if (advanceNext && !isLastSection) {
        const nextSection = ACTIVITY_SECTIONS[sectionIndex + 1];
        if (nextSection) setActiveSection(nextSection.code);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <ActivitiesHeroView
        title="Asesmen Data Kegiatan Masjid (7 Bidang / 28 Indikator)"
        subtitle="Jawab indikator kegiatan secara bertahap. Progres tersimpan per bidang."
        percentage={
          liveProgress.totalQuestions > 0
            ? Math.round((liveProgress.answeredCount / liveProgress.totalQuestions) * 100)
            : 0
        }
        answeredCount={liveProgress.answeredCount}
        totalQuestions={liveProgress.totalQuestions}
      />

      <Card>
        <div className="flex flex-wrap gap-3 text-xs">
          <Badge color="success">
            <span className="tabular-nums">Ya: {liveProgress.yesCount}</span>
          </Badge>
          <Badge color="warning">
            <span className="tabular-nums">Tidak: {liveProgress.noCount}</span>
          </Badge>
          <Badge color="secondary">
            <span className="tabular-nums">
              Belum Dijawab: {liveProgress.totalQuestions - liveProgress.answeredCount}
            </span>
          </Badge>
        </div>
      </Card>

      <ActivitySectionTabs
        activeSection={activeSection}
        sectionsProgress={liveProgress.sections}
        onSelectSection={setActiveSection}
      />

      {feedback ? (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <DraftStatusBar
        status={sectionDraft.status}
        lastSavedAt={sectionDraft.lastSavedAt}
        isOffline={sectionDraft.isOffline}
        pendingDraft={sectionDraft.pendingDraft}
        onRestore={sectionDraft.restoreDraft}
        onDiscard={sectionDraft.discardDraft}
      />

      <ActivityQuestionsGrid
        sectionTitle={currentSectionDef?.title}
        sectionDescription={currentSectionDef?.description}
        activeSectionCode={activeSection}
        questions={currentQuestions}
        answersMap={answersMap}
        canGoPrevious={sectionIndex > 0}
        isLastSection={isLastSection}
        isSaving={isSaving}
        onAnswerChange={handleAnswerChange}
        onPreviousSection={() => {
          const prev = ACTIVITY_SECTIONS[sectionIndex - 1];
          if (prev) setActiveSection(prev.code);
        }}
        onSaveCurrent={() => void saveCurrentSection(false)}
        onSaveAndNext={() => void saveCurrentSection(true)}
      />
    </div>
  );
}
