"use client";

import clsx from "clsx";
import { Check } from "lucide-react";

export interface WizardStepItem {
  readonly step: number;
  readonly title: string;
  readonly subtitle?: string;
}

interface WizardStepperProps {
  readonly steps: readonly WizardStepItem[];
  readonly currentStep: number;
  readonly onStepSelect?: (step: number) => void;
  readonly ariaLabel?: string;
  readonly className?: string;
}

export function WizardStepper({
  steps,
  currentStep,
  onStepSelect,
  ariaLabel = "Tahapan Proses",
  className,
}: WizardStepperProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={clsx(
        "w-full min-w-0 rounded-2xl border border-slate-200/90 bg-slate-50/70 px-3 py-3.5 sm:px-5 sm:py-4",
        className,
      )}
    >
      <ol className="flex w-full min-w-0 items-start justify-between">
        {steps.map((item, index) => {
          const isCompleted = item.step < currentStep;
          const isActive = item.step === currentStep;
          const isFirst = index === 0;
          const isLast = index === steps.length - 1;
          const prevCompleted = !isFirst && (steps[index - 1]?.step ?? 0) < currentStep;

          return (
            <li key={item.step} className="relative flex min-w-0 flex-1 flex-col items-center">
              {!isFirst ? (
                <span
                  aria-hidden="true"
                  className={clsx(
                    "pointer-events-none absolute top-[18px] right-1/2 left-0 h-0.5 transition-colors",
                    prevCompleted ? "bg-emerald-600" : "bg-slate-200",
                  )}
                />
              ) : null}

              {!isLast ? (
                <span
                  aria-hidden="true"
                  className={clsx(
                    "pointer-events-none absolute top-[18px] right-0 left-1/2 h-0.5 transition-colors",
                    isCompleted ? "bg-emerald-600" : "bg-slate-200",
                  )}
                />
              ) : null}

              <button
                type="button"
                aria-current={isActive ? "step" : undefined}
                onClick={() => onStepSelect?.(item.step)}
                className={clsx(
                  "group relative z-10 flex w-full min-w-0 cursor-pointer flex-col items-center rounded-xl px-1.5 text-center transition-opacity",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/40",
                )}
              >
                <span
                  className={clsx(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                    isCompleted
                      ? "bg-emerald-600 text-white shadow-xs"
                      : isActive
                        ? "bg-emerald-700 text-white shadow-sm ring-4 ring-emerald-100"
                        : "border-2 border-slate-300 bg-white text-slate-500 group-hover:border-emerald-400 group-hover:text-emerald-700",
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    item.step
                  )}
                </span>

                <span
                  className={clsx(
                    "mt-2 block w-full min-w-0 break-words text-xs font-semibold leading-snug sm:text-sm",
                    isActive
                      ? "text-emerald-900"
                      : isCompleted
                        ? "text-emerald-800"
                        : "text-slate-600",
                  )}
                >
                  {item.title}
                </span>

                {item.subtitle ? (
                  <span className="mt-0.5 hidden text-[11px] leading-tight text-slate-500 sm:block">
                    {item.subtitle}
                  </span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
