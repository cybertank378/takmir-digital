interface ActivitiesHeroCardProps {
  readonly title: string;
  readonly subtitle: string;
}

export function ActivitiesHeroCard({ title, subtitle }: ActivitiesHeroCardProps) {
  return (
    <div>
      <h1 className="text-xl font-semibold text-[#172b24]">{title}</h1>
      <p className="text-sm text-[#64748b]">{subtitle}</p>
    </div>
  );
}
