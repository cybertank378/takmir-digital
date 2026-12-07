import { Badge } from "@/shared-ui/components/Badge";

interface PublicationsDetailFieldProps {
  readonly statusLabel: string;
}

export function PublicationsDetailField({ statusLabel }: PublicationsDetailFieldProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e2e8f0] bg-[#f4f7f5] p-4">
      <div>
        <p className="text-xs text-[#64748b]">Status Publikasi Saat Ini</p>
        <p className="mt-0.5 text-sm font-semibold text-[#172b24]">{statusLabel}</p>
      </div>
      <Badge variant="active">Terverifikasi</Badge>
    </div>
  );
}
