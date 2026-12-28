import {
  LTMNU_TIER_BADGE_LABELS,
  type LtmnuRegistrationTier,
  parseLtmnuRegistrationTier,
} from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

interface LtmnuTierBadgeProps {
  readonly ltmnuCode?: string | null;
  readonly tier?: LtmnuRegistrationTier;
  readonly className?: string;
}

const TIER_STYLES: Readonly<Record<LtmnuRegistrationTier, string>> = {
  T1: "bg-sky-50 text-sky-800 ring-1 ring-sky-200",
  T2: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  T3: "bg-amber-50 text-amber-900 ring-1 ring-amber-300",
};

export function LtmnuTierBadge({ ltmnuCode, tier, className = "" }: LtmnuTierBadgeProps) {
  if (!ltmnuCode && !tier) {
    return (
      <span
        className={`inline-flex shrink-0 items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200 ${className}`.trim()}
      >
        Menunggu Verifikasi
      </span>
    );
  }

  const resolvedTier: LtmnuRegistrationTier =
    tier ?? (ltmnuCode ? parseLtmnuRegistrationTier(ltmnuCode) : "T1");

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold ${TIER_STYLES[resolvedTier]} ${className}`.trim()}
    >
      {LTMNU_TIER_BADGE_LABELS[resolvedTier]}
    </span>
  );
}
