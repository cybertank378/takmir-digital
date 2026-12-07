import { PublicationsDetailField } from "@/sections/publications/atoms/PublicationsDetailField";

interface PublicationsDetailCardProps {
  readonly statusLabel: string;
}

export function PublicationsDetailCard({ statusLabel }: PublicationsDetailCardProps) {
  return <PublicationsDetailField statusLabel={statusLabel} />;
}
