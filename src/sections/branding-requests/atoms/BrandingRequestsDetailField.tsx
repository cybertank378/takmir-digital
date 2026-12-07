import { Badge } from "@/shared-ui/components/Badge";

interface BrandingRequestsDetailFieldProps {
  readonly label: string;
  readonly isActive: boolean;
}

export function BrandingRequestsDetailField({ label, isActive }: BrandingRequestsDetailFieldProps) {
  return <Badge variant={isActive ? "active" : "warning"}>{label}</Badge>;
}
