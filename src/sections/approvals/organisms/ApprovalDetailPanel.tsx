"use client";

import { Check, CheckCircle2, ExternalLink, Info, RotateCcw, X } from "lucide-react";
import { APP_ROUTES } from "@/libs/Constants";
import { VerificationStatus } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { VerifiedMosqueQrPanel } from "@/sections/approvals/organisms/VerifiedMosqueQrPanel";
import {
    type ApprovalDecision,
    getStatusPill,
    getWorshipPlaceLabel,
} from "@/sections/approvals/utils/approvalsHelpers";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import { MasjidIcon } from "@/shared-ui/components/Icons";

interface ApprovalDetailPanelProps {
    readonly selected: AdminMosqueSummaryDTO | null;
    readonly notes: string;
    readonly onNotesChange: (value: string) => void;
    readonly onNavigate: (path: string) => () => void;
    readonly onOpenDecisionModal: (decision: ApprovalDecision) => void;
}

export function ApprovalDetailPanel({
    selected,
    notes,
    onNotesChange,
    onNavigate,
    onOpenDecisionModal,
}: ApprovalDetailPanelProps) {
    const completionPct = selected ? Math.min(100, Math.max(0, selected.completionPercentage)) : 0;
    const ringRadius = 24;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - completionPct / 100);
    const isSelectedVerified = selected?.verificationStatus === VerificationStatus.TERVERIFIKASI;

    return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#172b24]">Detail Pengajuan Verifikasi</h2>
                {selected ? (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onNavigate(APP_ROUTES.dashboardMosqueDetail(selected.id))}
                        rightIcon={
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        }
                        className="border-[#e2e8f0] bg-white font-semibold text-[#064d36] hover:bg-[#eaf5ef]"
                    >
                        Lihat Profil Lengkap
                    </Button>
                ) : null}
            </div>

            {selected ? (
                <div className="mt-4 space-y-4">
                    {/* Identity Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#e2e8f0] pb-4">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                                <MasjidIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="truncate text-lg font-bold text-[#172b24]">{selected.name}</h3>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#64748b]">
                                    <span className="rounded bg-[#eef2ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                                        {selected.ltmnuCode}
                                    </span>
                                    <span>Kec. {selected.districtName}</span>
                                </div>
                                <p className="mt-1 text-xs text-[#64748b]">
                                    {selected.fullAddress?.trim()
                                        ? selected.fullAddress
                                        : `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}, Kota Tangerang`}
                                </p>
                            </div>
                        </div>

                        <span
                            className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${getStatusPill(selected.verificationStatus).className
                                }`}
                        >
                            {getStatusPill(selected.verificationStatus).label}
                        </span>
                    </div>

                    {/* Kartu QR Lanskap + Panel Generate & Kelola QR Code */}
                    {isSelectedVerified ? (
                        <VerifiedMosqueQrPanel
                            mosque={selected}
                            onOpenPdfPage={onNavigate(
                                APP_ROUTES.dashboardQrCard(selected.id),
                            )}
                        />
                    ) : null}

                    {/* Ringkasan Data Pendaftaran */}
                    <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                        <h4 className="text-sm font-bold text-[#172b24]">Ringkasan Data Pendaftaran</h4>
                        <dl className="mt-2.5 space-y-1.5 text-xs">
                            <div className="flex flex-wrap gap-1.5">
                                <dt className="text-[#64748b]">Nama Masjid:</dt>
                                <dd className="font-semibold text-[#172b24]">{selected.name}</dd>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <dt className="text-[#64748b]">Jenis:</dt>
                                <dd className="font-semibold text-[#172b24]">
                                    {getWorshipPlaceLabel(selected.type)}
                                </dd>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <dt className="text-[#64748b]">Tahun Berdiri:</dt>
                                <dd className="font-semibold text-[#172b24]">
                                    {selected.foundedYear ?? "Belum diisi"}
                                </dd>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                <dt className="text-[#64748b]">Status Kepemilikan:</dt>
                                <dd className="font-semibold text-[#172b24]">
                                    {selected.landStatus?.trim() ? selected.landStatus : "Belum diisi"}
                                </dd>
                            </div>
                        </dl>
                    </div>

                    {/* Kelengkapan Data Wajib */}
                    <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4">
                        <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-[#172b24]">Kelengkapan Data Wajib</h4>
                            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#e2e8f0]">
                                Versi Data v{selected.version}
                            </span>
                        </div>
                        <div className="mt-3 flex items-center gap-4">
                            <div className="relative h-16 w-16 shrink-0">
                                <svg className="h-16 w-16 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
                                    <circle
                                        cx="30"
                                        cy="30"
                                        r={ringRadius}
                                        fill="none"
                                        stroke="#e2e8f0"
                                        strokeWidth="6"
                                    />
                                    <circle
                                        cx="30"
                                        cy="30"
                                        r={ringRadius}
                                        fill="none"
                                        stroke="#16734f"
                                        strokeWidth="6"
                                        strokeLinecap="round"
                                        strokeDasharray={ringCircumference}
                                        strokeDashoffset={ringOffset}
                                    />
                                </svg>
                                <span className="tabular-nums absolute inset-0 flex items-center justify-center text-xs font-bold text-[#172b24]">
                                    {completionPct}%
                                </span>
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-[#172b24]">
                                    {completionPct >= 100
                                        ? "Semua data wajib telah diisi"
                                        : "Kelengkapan profil wajib masjid"}
                                </p>
                                <p className="mt-0.5 text-xs text-[#64748b]">
                                    Terisi {completionPct}% dari seluruh komponen data profil masjid.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Keputusan Persetujuan */}
                    <div className="rounded-xl border border-[#e2e8f0] bg-white p-4">
                        <h4 className="text-sm font-bold text-[#172b24]">Keputusan Persetujuan</h4>
                        <p className="mt-0.5 text-xs text-[#64748b]">
                            Persetujuan akhir diberikan setelah hasil pemeriksaan Admin LTMNU dan kelengkapan data
                            ditinjau.
                        </p>

                        {selected.verificationStatus === VerificationStatus.DIREKOMENDASIKAN ? (
                            <div className="mt-3 space-y-3">
                                <TextAreaField
                                    aria-label="Catatan keputusan Super Admin"
                                    rows={2}
                                    size="sm"
                                    placeholder="Catatan pengesahan (opsional untuk persetujuan, wajib minimal 5 karakter untuk revisi/penolakan)..."
                                    value={notes}
                                    onChange={(e) => onNotesChange(e.target.value)}
                                />
                                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                                    <Button
                                        type="button"
                                        variant="filled"
                                        color="primary"
                                        leftIcon={Check}
                                        onClick={() => onOpenDecisionModal(VerificationStatus.TERVERIFIKASI)}
                                        fullWidth
                                    >
                                        Setujui &amp; Verifikasi
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="label"
                                        color="warning"
                                        leftIcon={RotateCcw}
                                        onClick={() => onOpenDecisionModal(VerificationStatus.PERLU_REVISI)}
                                        fullWidth
                                    >
                                        Kembalikan untuk Perbaikan
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="label"
                                        color="error"
                                        leftIcon={X}
                                        onClick={() => onOpenDecisionModal(VerificationStatus.DITOLAK)}
                                        fullWidth
                                    >
                                        Tolak Pengajuan
                                    </Button>
                                </div>
                            </div>
                        ) : selected.verificationStatus === VerificationStatus.TERVERIFIKASI ? (
                            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#bbf7d0] bg-[#eaf5ef] p-3.5 text-xs text-[#064d36]">
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span className="font-semibold">
                                        Masjid ini sudah disahkan TERVERIFIKASI dan siap diproses di menu Persetujuan
                                        Publikasi.
                                    </span>
                                </div>
                                <Button
                                    variant="filled"
                                    color="primary"
                                    size="sm"
                                    onClick={onNavigate(APP_ROUTES.DASHBOARD_PUBLICATIONS)}
                                    rightIcon={<ExternalLink className="h-3 w-3" aria-hidden="true" />}
                                    className="bg-[#16734f] font-semibold hover:bg-[#064d36]"
                                >
                                    Buka Publikasi
                                </Button>
                            </div>
                        ) : (
                            <div className="mt-3 rounded-xl border border-[#0b8c87]/30 bg-[#f0fdfa] p-3.5 text-xs text-[#115e59]">
                                <div className="flex items-start gap-2.5">
                                    <Info className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
                                    <div className="space-y-1.5">
                                        <p className="font-semibold">
                                            Menunggu Tahap Pemeriksaan Admin LTMNU (Status:{" "}
                                            {getStatusPill(selected.verificationStatus).label})
                                        </p>
                                        <p className="leading-relaxed">
                                            Sesuai pemisahan tugas (Segregation of Duties), pengajuan perlu
                                            direkomendasikan terlebih dahulu oleh Admin LTMNU sebelum dapat disahkan
                                            secara final oleh Super Admin.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-12 text-center text-sm text-[#64748b]">
                    <CheckCircle2 className="mb-2 h-7 w-7 text-[#16734f]" strokeWidth={1.75} />
                    <p>Pilih masjid di sebelah kiri untuk meninjau pengajuan verifikasi.</p>
                </div>
            )}
        </section>
    );
}