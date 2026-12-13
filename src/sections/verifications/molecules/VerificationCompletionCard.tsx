"use client";

interface VerificationCompletionCardProps {
  readonly completionPercentage: number;
}

export function VerificationCompletionCard({
  completionPercentage,
}: VerificationCompletionCardProps) {
  const completionPct = Math.min(100, Math.max(0, completionPercentage));
  const ringRadius = 24;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - completionPct / 100);

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-5">
      <h4 className="text-xs font-bold text-[#172b24]">Kelengkapan Data Wajib</h4>
      <div className="mt-3 flex items-center gap-3">
        <div className="relative h-14 w-14 shrink-0">
          <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
            <circle
              cx="30"
              cy="30"
              r={ringRadius}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="6"
            />
            <circle
              cx="30"
              cy="30"
              r={ringRadius}
              fill="none"
              stroke="#16734f"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="tabular-nums absolute inset-0 flex items-center justify-center text-xs font-bold text-[#172b24]">
            {completionPct}%
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-bold text-[#172b24]">
            {completionPct >= 100
              ? "Semua pertanyaan wajib telah diisi"
              : "Kelengkapan profil masjid"}
          </p>
          <p className="mt-0.5 text-[11px] text-[#64748b]">
            Terisi {completionPct}% dari seluruh isian wajib.
          </p>
        </div>
      </div>
      <p className="mt-2.5 text-[10px] leading-relaxed text-[#64748b]">
        Kelengkapan dihitung otomatis dari isian wajib pada seluruh tab Profil Masjid.
      </p>
    </div>
  );
}
