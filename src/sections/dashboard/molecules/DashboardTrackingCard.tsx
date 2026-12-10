"use client";

import { Check, CheckCircle2, Send } from "lucide-react";
import type { DashboardTrackingStep } from "@/sections/dashboard/utils/pengurusDashboardHelpers";
import { Button } from "@/shared-ui/components/Button";

interface DashboardTrackingCardProps {
    readonly steps: readonly DashboardTrackingStep[];
    readonly canSubmit: boolean;
    readonly onOpenConfirm: () => void;
}

export function DashboardTrackingCard({
    steps,
    canSubmit,
    onOpenConfirm,
}: DashboardTrackingCardProps) {
    return (
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-sm font-bold text-[#172b24]">
                    <CheckCircle2 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
                    <span>Status Pendataan</span>
                </h3>

                {canSubmit ? (
                    <Button
                        type="button"
                        variant="primary"
                        onClick={onOpenConfirm}
                        leftIcon={<Send className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    >
                        Ajukan Verifikasi
                    </Button>
                ) : null}
            </div>

            <div className="overflow-x-auto pb-1">
                <div className="relative grid min-w-[540px] grid-cols-6 gap-1.5 pt-2">
                    <div
                        className="absolute top-[22px] right-[8%] left-[8%] h-0.5 bg-[#e2e8f0]"
                        aria-hidden="true"
                    />
                    {steps.map((step) => (
                        <div
                            key={step.label}
                            className="relative z-10 flex flex-col items-center text-center"
                        >
                            {step.done ? (
                                <span className="grid h-7 w-7 place-items-center rounded-full bg-[#16734f] text-white shadow-sm">
                                    <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                                </span>
                            ) : step.active ? (
                                <span className="grid h-7 w-7 place-items-center rounded-full border-4 border-[#16734f] bg-white" />
                            ) : (
                                <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#cbd5e1] bg-white" />
                            )}
                            <span
                                className={`mt-2 text-[11px] leading-tight font-bold ${step.done || step.active ? "text-[#172b24]" : "text-[#64748b]"
                                    }`}
                            >
                                {step.label}
                            </span>
                            <span
                                className={`mt-0.5 text-[10px] leading-tight ${step.active ? "font-semibold text-[#16734f]" : "text-[#64748b]"
                                    }`}
                            >
                                ({step.sub})
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}