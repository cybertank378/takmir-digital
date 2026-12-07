import type { ReactNode } from "react";

export type BadgeVariant = "active" | "warning" | "neutral" | "danger" | "info";

export interface BadgeProps {
  readonly variant?: BadgeVariant;
  readonly children: ReactNode;
  readonly className?: string;
}

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  active: "bg-[#eaf5ef] text-[#16734f] border-[#16734f]/20",
  warning: "bg-[#fff3d8] text-[#92400e] border-[#f59e0b]/30",
  neutral: "bg-[#f4f7f5] text-[#64748b] border-[#e2e8f0]",
  danger: "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]",
  info: "bg-[#ecfeff] text-[#0b8c87] border-[#0b8c87]/25",
};

export function Badge({ variant = "neutral", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${BADGE_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
