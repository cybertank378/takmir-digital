import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { Badge } from "@/shared-ui/components/Badge";
import { MasjidIcon } from "@/shared-ui/components/Icons";
import { TableCell, TableRow } from "@/shared-ui/components/Table";

interface MosquesDetailFieldProps {
  readonly mosque: AdminMosqueSummaryDTO;
}

function getVerificationBadge(status: string): {
  label: string;
  variant: "active" | "warning" | "neutral" | "danger" | "info";
} {
  switch (status) {
    case "TERVERIFIKASI":
      return { label: "Terverifikasi", variant: "active" };
    case "DIREKOMENDASIKAN":
      return { label: "Direkomendasikan", variant: "info" };
    case "DALAM_PEMERIKSAAN":
      return { label: "Dalam Pemeriksaan", variant: "warning" };
    case "DIAJUKAN":
      return { label: "Diajukan", variant: "warning" };
    case "PERLU_REVISI":
      return { label: "Perlu Revisi", variant: "danger" };
    case "DITOLAK":
      return { label: "Ditolak", variant: "danger" };
    default:
      return { label: status.replaceAll("_", " "), variant: "neutral" };
  }
}

function getPublicationBadge(status: string): {
  label: string;
  variant: "active" | "warning" | "neutral" | "danger" | "info";
} {
  switch (status) {
    case "DISETUJUI":
      return { label: "Dipublikasikan", variant: "active" };
    case "MENUNGGU_PERSETUJUAN":
      return { label: "Menunggu Publikasi", variant: "warning" };
    case "DITOLAK":
      return { label: "Publikasi Ditolak", variant: "danger" };
    default:
      return { label: "Belum Diajukan", variant: "neutral" };
  }
}

export function MosquesDetailField({ mosque }: MosquesDetailFieldProps) {
  const verBadge = getVerificationBadge(mosque.verificationStatus);
  const pubBadge = getPublicationBadge(mosque.publicationStatus);

  return (
    <TableRow className="hover:bg-[#f4f7f5]">
      <TableCell className="px-3 py-3.5">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf5ef] text-[#064d36]">
            <MasjidIcon className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <div>
            <p className="font-semibold text-[#172b24]">{mosque.name}</p>
            <p className="font-mono text-xs text-[#64748b]">
              {mosque.ltmnuCode} · {mosque.type} · v{mosque.version}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="px-3 py-3.5 text-[#172b24]">
        <p className="font-medium">{mosque.districtName}</p>
        <p className="text-xs text-[#64748b]">{mosque.subDistrictName}</p>
      </TableCell>
      <TableCell className="px-3 py-3.5 tabular-nums">
        <div className="flex items-center gap-2">
          <div className="h-2 w-20 overflow-hidden rounded-full bg-[#e2e8f0]">
            <div
              className="h-full rounded-full bg-[#16734f]"
              style={{
                width: `${Math.min(100, mosque.completionPercentage)}%`,
              }}
            />
          </div>
          <span className="text-xs font-medium text-[#172b24]">{mosque.completionPercentage}%</span>
        </div>
      </TableCell>
      <TableCell className="px-3 py-3.5">
        <Badge variant={verBadge.variant}>{verBadge.label}</Badge>
      </TableCell>
      <TableCell className="px-3 py-3.5">
        <Badge variant={pubBadge.variant}>{pubBadge.label}</Badge>
      </TableCell>
      <TableCell className="px-3 py-3.5 text-right">
        <Link
          href={`/dashboard/mosques/${mosque.id}`}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-3 py-2 text-xs font-medium text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
        >
          <span>Detail &amp; Riwayat</span>
          <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
        </Link>
      </TableCell>
    </TableRow>
  );
}
