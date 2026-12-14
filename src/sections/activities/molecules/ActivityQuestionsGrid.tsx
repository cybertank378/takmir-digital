"use client";

import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import type { ActivityQuestionDefinition } from "@/modules/activities/domain/types/ActivityTypes";
import Button from "@/shared-ui/components/Button";
import Card from "@/shared-ui/components/Card";
import CheckboxGroup from "@/shared-ui/components/CheckboxGroup";

export type YesNoValue = "YES" | "NO";

const YES_NO_OPTIONS: readonly { readonly label: string; readonly value: YesNoValue }[] = [
    { label: "Ya", value: "YES" },
    { label: "Tidak", value: "NO" },
];

interface ActivityQuestionsGridProps {
    readonly sectionTitle?: string;
    readonly sectionDescription?: string;
    readonly activeSectionCode: string;
    readonly questions: readonly ActivityQuestionDefinition[];
    readonly answersMap: Readonly<Record<string, boolean>>;
    readonly canGoPrevious: boolean;
    readonly isLastSection: boolean;
    readonly isSaving: boolean;
    readonly onAnswerChange: (questionCode: string, nextValues: YesNoValue[]) => void;
    readonly onPreviousSection: () => void;
    readonly onSaveCurrent: () => void;
    readonly onSaveAndNext: () => void;
}

export function ActivityQuestionsGrid({
    sectionTitle,
    sectionDescription,
    activeSectionCode,
    questions,
    answersMap,
    canGoPrevious,
    isLastSection,
    isSaving,
    onAnswerChange,
    onPreviousSection,
    onSaveCurrent,
    onSaveAndNext,
}: ActivityQuestionsGridProps) {
    return (
        <Card title={sectionTitle} subtitle={sectionDescription}>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {questions.map((q) => {
                    const currentAnswer = answersMap[q.questionCode];
                    const selectedValue: YesNoValue[] =
                        currentAnswer === true ? ["YES"] : currentAnswer === false ? ["NO"] : [];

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

                            <div className="rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2.5">
                                <CheckboxGroup
                                    direction="horizontal"
                                    options={[...YES_NO_OPTIONS]}
                                    value={selectedValue}
                                    onChange={(vals) => onAnswerChange(q.questionCode, vals)}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-6 grid grid-cols-2 items-center gap-2 border-t border-[#e2e8f0] pt-4 sm:flex sm:flex-row sm:justify-between">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!canGoPrevious}
                    onClick={onPreviousSection}
                    leftIcon={ArrowLeft}
                    className="w-full justify-center !whitespace-normal px-2.5 text-xs sm:w-auto sm:!whitespace-nowrap sm:px-4 sm:text-sm"
                >
                    Sebelumnya
                </Button>

                {isLastSection ? (
                    <Button
                        variant="filled"
                        color="primary"
                        size="sm"
                        loading={isSaving}
                        onClick={onSaveCurrent}
                        leftIcon={Save}
                        className="w-full justify-center !whitespace-normal px-2.5 text-xs sm:w-auto sm:!whitespace-nowrap sm:px-4 sm:text-sm"
                    >
                        AJUKAN VERIFIKASI
                    </Button>
                ) : (
                    <>
                        <Button
                            size="sm"
                            loading={isSaving}
                            onClick={onSaveAndNext}
                            leftIcon={ArrowRight}
                            className="w-full justify-center !whitespace-normal px-2.5 text-xs sm:order-3 sm:w-auto sm:!whitespace-nowrap sm:px-4 sm:text-sm"
                        >
                            Simpan &amp; Berikutnya
                        </Button>

                        <Button
                            variant="outline"
                            color="primary"
                            size="sm"
                            loading={isSaving}
                            onClick={onSaveCurrent}
                            leftIcon={Save}
                            className="col-span-2 w-full justify-center !whitespace-normal px-2.5 text-xs sm:order-2 sm:ml-auto sm:w-auto sm:!whitespace-nowrap sm:px-4 sm:text-sm"
                        >
                            {`Simpan Bidang ${activeSectionCode}`}
                        </Button>
                    </>
                )}
            </div>
        </Card>
    );
}