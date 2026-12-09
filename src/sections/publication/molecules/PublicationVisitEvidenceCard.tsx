"use client";

import { CalendarClock, Camera, ExternalLink, FileText, UserCheck } from "lucide-react";
import { Badge } from "@/shared-ui/components/Badge";

export interface PublicationEvidenceDTO {
    readonly id: string;
    readonly fileName?: string | null;
    readonly mimeType?: string | null;
    readonly sizeBytes?: number | null;
    readonly url?: string | null;
}

export interface PublicationVisitEvidenceCardProps {
    readonly chronology: string | null | undefined;
    readonly evidences: readonly PublicationEvidenceDTO[];
    readonly submittedByName?: string | null;
    readonly submittedAt?: Date | string | null;
    readonly slaDueAt?: Date | string | null;
}

function formatDateTime(value: Date | string | null | undefined): string {
    if (!value) return "-";
    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) return typeof value === "string" ? value : "-";
    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(parsed);
}

function formatFileSize(bytes: number | null | undefined): string {
    if (!bytes || bytes <= 0) return "-";
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function resolveEvidenceUrl(evidence: PublicationEvidenceDTO): string {
    if (evidence.url && evidence.url.trim().length > 0) {
        return evidence.url;
    }
    return `/api/publications/evidences/${encodeURIComponent(evidence.id)}`;
}

export function PublicationVisitEvidenceCard({
    chronology,
    evidences,
    submittedByName,
    submittedAt,
    slaDueAt,
}: PublicationVisitEvidenceCardProps) {
    return (
        <section
            aria-label="Bukti Kunjungan Lapangan Admin LTMNU"
            className="space-y-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:p-5"
        >
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                    <h3 className="text-sm font-semibold text-[#172b24]">
                        Bukti Kunjungan Lapangan (Laporan Admin LTMNU)
                    </h3>
                    <p className="mt-0.5 text-xs text-[#64748b]">
                        Kronologi verifikasi lapangan dan foto bukti yang diajukan untuk publikasi portal.
                    </p>
                </div>
                <Badge variant={evidences.length > 0 ? "active" : "warning"}>
                    {evidences.length} Foto Bukti
                </Badge>
            </div>

            {submittedByName || submittedAt || slaDueAt ? (
                <div className="grid grid-cols-1 gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-2.5 text-xs sm:grid-cols-3">
                    <div className="flex items-center gap-2 text-[#172b24]">
                        <UserCheck className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                        <div className="min-w-0">
                            <span className="text-[#64748b]">Pelapor: </span>
                            <span className="font-medium">{submittedByName || "Admin LTMNU"}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[#172b24]">
                        <CalendarClock className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                        <div className="min-w-0">
                            <span className="text-[#64748b]">Diajukan: </span>
                            <span className="font-medium tabular-nums">{formatDateTime(submittedAt)}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-[#172b24]">
                        <CalendarClock className="h-4 w-4 shrink-0 text-[#0b8c87]" strokeWidth={1.75} />
                        <div className="min-w-0">
                            <span className="text-[#64748b]">Target SLA: </span>
                            <span className="font-medium tabular-nums">{formatDateTime(slaDueAt)}</span>
                        </div>
                    </div>
                </div>
            ) : null}

            <div className="rounded-lg border border-[#e2e8f0] bg-white p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172b24]">
                    <FileText className="h-4 w-4 text-[#064d36]" strokeWidth={1.75} />
                    <span>Deskripsi Kronologi Lapangan</span>
                </div>
                {chronology && chronology.trim().length > 0 ? (
                    <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#172b24]">
                        {chronology}
                    </p>
                ) : (
                    <p className="mt-2 text-xs text-[#64748b]">
                        Kronologi lapangan belum tercatat pada pengajuan ini.
                    </p>
                )}
            </div>

            <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#172b24]">
                    <Camera className="h-4 w-4 text-[#064d36]" strokeWidth={1.75} />
                    <span>Foto Bukti Kunjungan</span>
                </div>

                {evidences.length === 0 ? (
                    <div className="mt-2 rounded-lg border border-dashed border-[#cbd5e1] bg-white px-4 py-6 text-center text-xs text-[#64748b]">
                        Tidak ada foto bukti kunjungan yang dilampirkan.
                    </div>
                ) : (
                    <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {evidences.map((evidence, index) => {
                            const src = resolveEvidenceUrl(evidence);
                            const label = evidence.fileName || `Foto bukti kunjungan ${index + 1}`;
                            return (
                                <div
                                    key={evidence.id || `${label}-${index}`}
                                    className="overflow-hidden rounded-lg border border-[#e2e8f0] bg-white shadow-2xs"
                                >
                                    <a
                                        href={src}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="group relative block aspect-[4/3] w-full overflow-hidden bg-[#f1f5f9]"
                                    >
                                        <img
                                            src={src}
                                            alt={label}
                                            className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                                        />
                                        <span className="absolute top-2 left-2 rounded bg-slate-900/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                                            Bukti #{index + 1}
                                        </span>
                                    </a>

                                    <div className="flex items-center justify-between gap-2 p-2.5">
                                        <div className="min-w-0">
                                            <p className="truncate text-xs font-medium text-[#172b24]" title={label}>
                                                {label}
                                            </p>
                                            <p className="text-[11px] text-[#64748b] tabular-nums">
                                                {formatFileSize(evidence.sizeBytes)}
                                            </p>
                                        </div>
                                        <a
                                            href={src}
                                            target="_blank"
                                            rel="noreferrer"
                                            aria-label={`Buka ${label}`}
                                            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#e2e8f0] text-[#064d36] transition-colors hover:bg-[#eaf5ef]"
                                        >
                                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
}