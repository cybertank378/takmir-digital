"use client";

import { AlertTriangle, Clock, Compass, KeyRound, ShieldAlert } from "lucide-react";
import type { ElementType } from "react";
import { MasjidIcon } from "@/shared-ui/components/Icons";

export type ErrorCodeVariant = "404" | "403" | "401" | "500" | "503";

interface IslamicErrorIllustrationProps {
  readonly code: ErrorCodeVariant;
}

const STATUS_BADGE_CONFIG: Readonly<
  Record<
    ErrorCodeVariant,
    {
      readonly icon: ElementType;
      readonly badgeClassName: string;
    }
  >
> = {
  "404": {
    icon: Compass,
    badgeClassName: "border-[#b7e1cc] bg-[#eaf5ef] text-[#064d36]",
  },
  "403": {
    icon: ShieldAlert,
    badgeClassName: "border-amber-200 bg-amber-50 text-amber-800",
  },
  "401": {
    icon: KeyRound,
    badgeClassName: "border-amber-200 bg-amber-50 text-amber-800",
  },
  "500": {
    icon: AlertTriangle,
    badgeClassName: "border-rose-200 bg-rose-50 text-rose-700",
  },
  "503": {
    icon: Clock,
    badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
};

export function IslamicErrorIllustration({ code }: IslamicErrorIllustrationProps) {
  const { icon: StatusIcon, badgeClassName } = STATUS_BADGE_CONFIG[code];

  return (
    <div
      role="img"
      aria-label={`Ilustrasi Islami halaman status ${code}`}
      className="relative mx-auto flex h-44 w-44 items-center justify-center"
    >
      {/* Decorative Islamic Arch Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-t-full rounded-b-3xl border-2 border-[#b7e1cc] bg-gradient-to-b from-[#eaf5ef] to-[#f8fbf9] shadow-xs"
      />
      <div
        aria-hidden="true"
        className="absolute inset-2.5 rounded-t-full rounded-b-2xl border border-dashed border-[#a7dfc4]"
      />

      {/* Central MasjidIcon */}
      <div className="relative z-10 flex flex-col items-center justify-center text-[#064d36]">
        <MasjidIcon className="h-24 w-24 text-[#064d36]" aria-hidden="true" />
      </div>

      {/* Contextual Error Code Badge */}
      <div
        className={`absolute -right-2 -bottom-2 z-20 flex items-center gap-1.5 rounded-full border px-3 py-1.5 shadow-sm ${badgeClassName}`}
      >
        <StatusIcon className="h-4 w-4 shrink-0" strokeWidth={2} aria-hidden="true" />
        <span className="font-mono text-xs font-bold tracking-tight">{code}</span>
      </div>
    </div>
  );
}
