"use client";

import { ArrowLeft, ArrowRight, CheckCircle2, Save } from "lucide-react";
import { useMemo, useState } from "react";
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
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { TextInput } from "@/shared-ui/components/TextInput";

interface ActivityQuestionnaireViewProps {
  readonly initialAssessment: MosqueActivityAssessmentDTO;
}

export function ActivityQuestionnaireView({ initialAssessment }: ActivityQuestionnaireViewProps) {
  const activitiesApi = useActivitiesApi();
  const [activeSection, setActiveSection] = useState<ActivitySectionCode>("A");
  const [answersMap, setAnswersMap] = useState<
    Readonly<Record<string, { readonly answer: boolean; readonly notes: string }>>
  >(() => {
    const map: Record<string, { readonly answer: boolean; readonly notes: string }> = {};
    for (const item of initialAssessment.answers) {
      map[item.questionCode] = {
        answer: item.answer,
        notes: item.notes ?? "",
      };
    }
    return map;
  });

  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  // Real-time progress recalculation from current in-memory answers
  const liveProgress = useMemo(() => {
    const now = new Date();
    const list: ActivityAnswerDTO[] = Object.entries(answersMap).map(([questionCode, val]) => ({
      questionCode,
      sectionCode: (questionCode[0] ?? "A") as ActivitySectionCode,
      answer: val.answer,
      notes: val.notes || null,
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

  const setQuestionAnswer = (questionCode: string, answer: boolean) => {
    setAnswersMap((prev) => ({
      ...prev,
      [questionCode]: {
        answer,
        notes: prev[questionCode]?.notes ?? "",
      },
    }));
  };

  const setQuestionNotes = (questionCode: string, notes: string) => {
    setAnswersMap((prev) => {
      const existing = prev[questionCode];
      if (!existing) return prev;
      return {
        ...prev,
        [questionCode]: {
          answer: existing.answer,
          notes,
        },
      };
    });
  };

  const saveCurrentSection = async (advanceNext: boolean) => {
    const sectionPayload = currentQuestions
      .map((q) => {
        const entry = answersMap[q.questionCode];
        if (!entry) return null;
        return {
          questionCode: q.questionCode,
          answer: entry.answer,
          notes: entry.notes || null,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (sectionPayload.length === 0) {
      if (advanceNext && sectionIndex < ACTIVITY_SECTIONS.length - 1) {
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

      setFeedback({
        ok: true,
        text: `Jawaban Bidang ${activeSection} berhasil disimpan.`,
      });

      if (advanceNext && sectionIndex < ACTIVITY_SECTIONS.length - 1) {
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

      {/* Progres Global */}
      <Card>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-3 text-xs">
            <Badge variant="active">
              <span className="tabular-nums">Ya: {liveProgress.yesCount}</span>
            </Badge>
            <Badge variant="warning">
              <span className="tabular-nums">Tidak: {liveProgress.noCount}</span>
            </Badge>
            <Badge variant="neutral">
              <span className="tabular-nums">
                Belum Dijawab: {liveProgress.totalQuestions - liveProgress.answeredCount}
              </span>
            </Badge>
          </div>
        </div>
      </Card>

      {/* 7 Tab Bidang */}
      <nav aria-label="Tab 7 Bidang Kegiatan" className="flex gap-2 overflow-x-auto pb-1">
        {ACTIVITY_SECTIONS.map((section) => {
          const secProg = liveProgress.sections.find((s) => s.sectionCode === section.code);
          const isActive = section.code === activeSection;
          return (
            <button
              key={section.code}
              type="button"
              onClick={() => setActiveSection(section.code)}
              className={`flex min-h-11 shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                isActive
                  ? "border-[#16734f] bg-[#16734f] text-white"
                  : "border-[#e2e8f0] bg-white text-[#172b24] hover:bg-[#eaf5ef]"
              }`}
            >
              {secProg?.isComplete ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              ) : null}
              <span>Bidang {section.code}</span>
              <span className="tabular-nums opacity-85">
                ({secProg?.answeredCount ?? 0}/{secProg?.totalCount ?? 0})
              </span>
            </button>
          );
        })}
      </nav>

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

      <Card title={currentSectionDef?.title} subtitle={currentSectionDef?.description}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {currentQuestions.map((q) => {
            const current = answersMap[q.questionCode];
            return (
              <div
                key={q.questionCode}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#e2e8f0] p-4"
              >
                <div>
                  <span className="inline-block rounded-md bg-[#eaf5ef] px-2 py-0.5 text-xs font-semibold text-[#16734f]">
                    {q.questionCode}
                  </span>
                  <p className="mt-2 text-sm font-medium text-[#172b24]">{q.label}</p>
                </div>

                <div className="flex flex-col gap-3">
                  <div className="grid grid-cols-2 gap-2">
                    <label
                      className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium ${
                        current?.answer === true
                          ? "border-[#16734f] bg-[#eaf5ef] text-[#16734f]"
                          : "border-[#e2e8f0] bg-white text-[#172b24]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.questionCode}`}
                        checked={current?.answer === true}
                        onChange={() => setQuestionAnswer(q.questionCode, true)}
                      />
                      <span>Ya</span>
                    </label>
                    <label
                      className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium ${
                        current?.answer === false
                          ? "border-[#b91c1c] bg-[#fef2f2] text-[#b91c1c]"
                          : "border-[#e2e8f0] bg-white text-[#172b24]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`q-${q.questionCode}`}
                        checked={current?.answer === false}
                        onChange={() => setQuestionAnswer(q.questionCode, false)}
                      />
                      <span>Tidak</span>
                    </label>
                  </div>

                  {current ? (
                    <TextInput
                      label="Catatan (Opsional)"
                      placeholder="Contoh: Jadwal setiap malam Jumat"
                      value={current.notes}
                      onChange={(e) => setQuestionNotes(q.questionCode, e.target.value)}
                    />
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#e2e8f0] pt-4">
          <Button
            variant="outline"
            disabled={sectionIndex <= 0}
            onClick={() => {
              const prev = ACTIVITY_SECTIONS[sectionIndex - 1];
              if (prev) setActiveSection(prev.code);
            }}
            leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
          >
            Sebelumnya
          </Button>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              isLoading={isSaving}
              onClick={() => void saveCurrentSection(false)}
              leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
            >
              Simpan Bidang {activeSection}
            </Button>

            {sectionIndex < ACTIVITY_SECTIONS.length - 1 ? (
              <Button
                isLoading={isSaving}
                onClick={() => void saveCurrentSection(true)}
                leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                Simpan &amp; Berikutnya
              </Button>
            ) : null}
          </div>
        </div>
      </Card>
    </div>
  );
}
