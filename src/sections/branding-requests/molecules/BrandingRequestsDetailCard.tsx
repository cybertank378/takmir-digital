import { BrandingRequestsDetailField } from "@/sections/branding-requests/atoms/BrandingRequestsDetailField";

interface BrandingRequestsDetailCardProps {
  readonly statusLabel: string;
  readonly isCompleted: boolean;
}

export function BrandingRequestsDetailCard({
  statusLabel,
  isCompleted,
}: BrandingRequestsDetailCardProps) {
  return <BrandingRequestsDetailField label={statusLabel} isActive={isCompleted} />;
}
