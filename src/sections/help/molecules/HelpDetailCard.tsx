import { HelpDetailField } from "@/sections/help/atoms/HelpDetailField";

interface HelpDetailCardProps {
  readonly items: readonly {
    readonly id: string;
    readonly title: string;
    readonly description: string;
  }[];
}

export function HelpDetailCard({ items }: HelpDetailCardProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {items.map((item) => (
        <HelpDetailField key={item.id} title={item.title} description={item.description} />
      ))}
    </div>
  );
}
