interface ApprovalsDetailFieldProps {
  readonly label: string;
  readonly value: string;
  readonly valueClassName?: string;
}

export function ApprovalsDetailField({
  label,
  value,
  valueClassName = "font-medium text-[#172b24]",
}: ApprovalsDetailFieldProps) {
  return (
    <div>
      <dt className="text-xs text-[#64748b]">{label}</dt>
      <dd className={valueClassName}>{value}</dd>
    </div>
  );
}
