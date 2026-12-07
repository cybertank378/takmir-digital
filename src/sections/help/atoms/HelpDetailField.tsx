interface HelpDetailFieldProps {
  readonly title: string;
  readonly description: string;
}

export function HelpDetailField({ title, description }: HelpDetailFieldProps) {
  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
      <h3 className="text-sm font-semibold text-[#064d36]">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-[#64748b]">{description}</p>
    </div>
  );
}
