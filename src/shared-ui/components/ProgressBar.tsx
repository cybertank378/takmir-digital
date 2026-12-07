export interface ProgressBarProps {
  readonly value: number;
  readonly max?: number;
  readonly label?: string;
  readonly showPercentage?: boolean;
  readonly className?: string;
}

export function ProgressBar({
  value,
  max = 100,
  label = "Progres kelengkapan",
  showPercentage = true,
  className = "",
}: ProgressBarProps) {
  const safeMax = max > 0 ? max : 100;
  const clampedValue = Math.min(Math.max(value, 0), safeMax);
  const percentage = Math.round((clampedValue / safeMax) * 100);

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <div className="flex items-center justify-between text-xs font-medium text-[#172b24]">
        <span>{label}</span>
        {showPercentage ? (
          <span className="tabular-nums font-semibold text-[#16734f]">{percentage}%</span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={clampedValue}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]"
      >
        <div
          className="h-full rounded-full bg-[#16734f] transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
