interface DashboardDetailFieldProps {
  readonly label: string;
  readonly value: string;
  readonly subtext?: string;
}

export function DashboardDetailField({ label, value, subtext }: DashboardDetailFieldProps) {
  return (
    <div className="text-sm text-[#172b24]">
      <p className="font-medium text-[#64748b]">{label}</p>
      <p className="mt-1">{value}</p>
      {subtext ? <p className="mt-1 text-xs text-[#64748b]">{subtext}</p> : null}
    </div>
  );
}
