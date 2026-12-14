"use client";

import { History } from "lucide-react";
import type { MosqueVersionHistoryEntryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { Badge } from "@/shared-ui/components/Badge";
import { Card } from "@/shared-ui/components/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface MosqueDiffTableCardProps {
  readonly history: readonly MosqueVersionHistoryEntryDTO[];
}

function formatDiffValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "- (kosong)";
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "- (kosong)";
    return value
      .map((item) => {
        if (item && typeof item === "object") {
          const record = item as { platform?: unknown; handleOrUrl?: unknown };
          if (record.platform || record.handleOrUrl) {
            return `${String(record.platform ?? "")}: ${String(record.handleOrUrl ?? "")}`.trim();
          }
          return JSON.stringify(item);
        }
        return String(item);
      })
      .join(", ");
  }
  if (typeof value === "boolean") {
    return value ? "Ya" : "Tidak";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

export function MosqueDiffTableCard({ history }: MosqueDiffTableCardProps) {
  return (
    <Card
      title="Riwayat Perubahan Versi & Diff Viewer"
      subtitle="Perbandingan field yang berubah pada setiap penyimpanan profil"
    >
      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#e2e8f0] py-10 text-center text-sm text-[#64748b]">
          <History className="mb-2 h-6 w-6 text-[#64748b]" strokeWidth={1.75} />
          <p>Belum ada riwayat perubahan versi untuk masjid ini.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {history.map((entry) => (
            <div key={entry.id} className="rounded-lg border border-[#e2e8f0] bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-3">
                <div className="flex items-center gap-2">
                  <Badge variant="info">Versi v{entry.version}</Badge>
                  <span className="text-sm font-semibold text-[#172b24]">
                    {entry.changedByName}
                  </span>
                  {entry.reason ? (
                    <span className="text-xs text-[#64748b]">({entry.reason})</span>
                  ) : null}
                </div>
                <span suppressHydrationWarning className="text-xs tabular-nums text-[#64748b]">
                  {new Date(entry.createdAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}
                </span>
              </div>

              {entry.diffs.length === 0 ? (
                <p className="mt-3 text-xs text-[#64748b]">
                  Tidak ada perbedaan nilai field yang tercatat pada versi ini.
                </p>
              ) : (
                <div className="mt-3">
                  <Table variant="plain" className="text-xs">
                    <TableHead>
                      <TableRow className="border-b border-[#e2e8f0] text-[#64748b]">
                        <TableHeaderCell className="py-2 pr-3 font-semibold normal-case tracking-normal">
                          Field
                        </TableHeaderCell>
                        <TableHeaderCell className="px-3 py-2 font-semibold normal-case tracking-normal">
                          Nilai Sebelumnya
                        </TableHeaderCell>
                        <TableHeaderCell className="py-2 pl-3 font-semibold normal-case tracking-normal">
                          Nilai Baru
                        </TableHeaderCell>
                      </TableRow>
                    </TableHead>
                    <TableBody className="divide-y divide-[#e2e8f0]">
                      {entry.diffs.map((diff) => (
                        <TableRow key={diff.field}>
                          <TableCell className="py-2 pr-3 font-mono font-medium text-[#172b24]">
                            {diff.field}
                          </TableCell>
                          <TableCell className="px-3 py-2 text-red-700">
                            <span className="rounded bg-red-50 px-1.5 py-0.5">
                              {formatDiffValue(diff.oldValue)}
                            </span>
                          </TableCell>
                          <TableCell className="py-2 pl-3 text-[#064d36]">
                            <span className="rounded bg-[#eaf5ef] px-1.5 py-0.5">
                              {formatDiffValue(diff.newValue)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
