"use client";

import {
    Check,
    CheckCircle2,
    ExternalLink,
    FileText,
    Play,
    RotateCcw,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { UserRole, VerificationStatus } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { VerifiedMosqueQrPanel } from "@/sections/approvals/organisms/VerifiedMosqueQrPanel";
import {
    DETAIL_TABS,
    type DetailTabKey,
    getStatusPill,
} from "@/sections/verifications/utils/verificationsHelpers";
import Button from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import { MasjidIcon } from "@/shared-ui/components/Icons";

interface VerificationDetailPanelProps {
    readonly selected: AdminMosqueSummaryDTO | null;
    readonly userRole: DomainUserRole;
    readonly activeTab: DetailTabKey;
    readonly notes: string;
    readonly isSubmitting: boolean;
    readonly onTabChange: (tab: DetailTabKey) => void;
    readonly onNotesChange: (value: string) => void;
    readonly onStartReview: () => void;
    readonly onRecommend: (decision: "DIREKOMENDASIKAN" | "PERLU_REVISI") => void;
}

export function VerificationDetailPanel({
    selected,
    userRole,
    activeTab,
    notes,
    isSubmitting,
    onTabChange,
    onNotesChange,
    onStartReview,
    onRecommend,
}: VerificationDetailPanelProps) {
    const router = useRouter();

    const handleOpenMosqueDetail = () => {
        if (!selected) return;
        router.push(`/dashboard/mosques/${selected.id}`);
    };

    const handleOpenQrPdfPage = () => {
        if (!selected) return;
        router.push(`/dashboard/qr-card?mosqueId=${encodeURIComponent(selected.id)}`);
    };

    const showVerifiedQrPanel =
        userRole === UserRole.SUPER_ADMIN &&
        selected?.verificationStatus === VerificationStatus.TERVERIFIKASI;

    const completionPct = selected ? Math.min(100, Math.max(0, selected.completionPercentage)) : 0;
    const ringRadius = 24;
    const ringCircumference = 2 * Math.PI * ringRadius;
    const ringOffset = ringCircumference * (1 - completionPct / 100);
    const hasCoordinates =
        typeof selected?.latitude === "number" &&
        Number.isFinite(selected.latitude) &&
        typeof selected?.longitude === "number" &&
        Number.isFinite(selected.longitude);

    return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#172b24]">Detail Verifikasi Pendaftaran</h2>
                {selected ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleOpenMosqueDetail}
                        rightIcon={
                            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        }
                        className="border-[#e2e8f0] bg-white font-semibold text-[#064d36] hover:bg-[#eaf5ef]"
                    >
                        Detail Lengkap
                    </Button>
                ) : null}
            </div>

            {selected ? (
                <div className="mt-4 space-y-4">
                    {/* Identity Header */}
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                                <MasjidIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <h3 className="truncate text-lg font-bold text-[#172b24]">{selected.name}</h3>
                                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                                    <span className="rounded bg-[#eef2ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                                        {selected.ltmnuCode}
                                    </span>
                                    <span className="rounded bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                                        {selected.districtName}
                                    </span>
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

                    {/* Kartu QR Lanskap + Panel Generate & Kelola QR Code (khusus SuperAdmin) */}
                    {showVerifiedQrPanel ? (
                        <VerifiedMosqueQrPanel
                            mosque={selected}
                            onOpenPdfPage={handleOpenQrPdfPage}
                        />
                    ) : null}

                    {/* 6 Interactive Tabs */}
                    <div
                        role="tablist"
                        aria-label="Tab detail verifikasi masjid"
                        className="flex flex-wrap gap-1 border-b border-[#e2e8f0]"
                    >
                        {DETAIL_TABS.map((tab) => {
                            const isActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => onTabChange(tab.key)}
                                    className={`border-b-2 px-2.5 py-2 text-xs font-semibold transition-colors ${isActive
                                        ? "border-[#16734f] text-[#16734f]"
                                        : "border-transparent text-[#64748b] hover:text-[#172b24]"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {/* Tab Content + Kelengkapan Data Wajib */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-7">
                            {activeTab === "identity" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Identitas & Registrasi</h4>
                                    <p>
                                        <span className="text-[#64748b]">Nama Masjid: </span>
                                        <span className="font-semibold text-[#172b24]">{selected.name}</span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Jenis Tempat Ibadah: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.type === "MUSHOLLA" ? "Musholla" : "Masjid"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Tahun Berdiri: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.foundedYear ?? "Belum diisi"}
                                        </span>
                                    </p>
                                </div>
                            ) : null}

                            {activeTab === "affiliation" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Afiliasi & Ke-NU-an</h4>
                                    <p>
                                        <span className="text-[#64748b]">Afiliasi: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.keNuanIdentity?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Pedoman Fiqh: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.fiqhMadzhab?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Pedoman Aqidah: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.aqidahGuideline?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Rujukan Tasawuf: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.tasawufReference?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                </div>
                            ) : null}

                            {activeTab === "typology" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Tipologi & Karakteristik</h4>
                                    <p>
                                        <span className="text-[#64748b]">Tipologi: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.typology?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Kapasitas: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {typeof selected.capacity === "number"
                                                ? `${selected.capacity} jamaah`
                                                : "Belum diisi"}
                                        </span>
                                    </p>
                                </div>
                            ) : null}

                            {activeTab === "location" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Lokasi & Kontak</h4>
                                    <p>
                                        <span className="text-[#64748b]">Kecamatan: </span>
                                        <span className="font-semibold text-[#172b24]">{selected.districtName}</span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Alamat: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.fullAddress?.trim() ||
                                                `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}`}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Koordinat: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {hasCoordinates ? "Tersedia" : "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Kontak: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.phone?.trim() || selected.email?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                </div>
                            ) : null}

                            {activeTab === "history" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Sejarah & Kepemilikan</h4>
                                    <p>
                                        <span className="text-[#64748b]">Status Kepemilikan: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.landStatus?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Status Bangunan: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.buildingStatus?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                    <p>
                                        <span className="text-[#64748b]">Sejarah: </span>
                                        <span className="font-semibold text-[#172b24]">
                                            {selected.history?.trim() || "Belum diisi"}
                                        </span>
                                    </p>
                                </div>
                            ) : null}

                            {activeTab === "documentation" ? (
                                <div className="space-y-2 text-xs">
                                    <h4 className="text-sm font-bold text-[#172b24]">Dokumentasi</h4>
                                    <p className="flex items-center gap-1.5 text-[#172b24]">
                                        <FileText className="h-3.5 w-3.5 text-[#16734f]" aria-hidden="true" />
                                        <span>
                                            Dokumentasi: Foto masjid dan dokumen pendukung ({selected.documentCount ?? 0}{" "}
                                            berkas terunggah)
                                        </span>
                                    </p>
                                    <Button
                                        type="button"
                                        variant="label"
                                        color="primary"
                                        size="sm"
                                        rightIcon={ExternalLink}
                                        onClick={handleOpenMosqueDetail}
                                    >
                                        Lihat berkas di Detail Masjid
                                    </Button>
                                </div>
                            ) : null}
                        </div>

                        {/* Kelengkapan Data Wajib */}
                        <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-5">
                            <h4 className="text-xs font-bold text-[#172b24]">Kelengkapan Data Wajib</h4>
                            <div className="mt-3 flex items-center gap-3">
                                <div className="relative h-14 w-14 shrink-0">
                                    <svg className="h-14 w-14 -rotate-90" viewBox="0 0 60 60" aria-hidden="true">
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
                                <div className="min-w-0">
                                    <p className="text-xs font-bold text-[#172b24]">
                                        {completionPct >= 100
                                            ? "Semua pertanyaan wajib telah diisi"
                                            : "Kelengkapan profil masjid"}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-[#64748b]">
                                        Terisi {completionPct}% dari seluruh isian wajib.
                                    </p>
                                </div>
                            </div>
                            <p className="mt-2.5 text-[10px] leading-relaxed text-[#64748b]">
                                Kelengkapan dihitung otomatis dari isian wajib pada seluruh tab Profil Masjid.
                            </p>
                        </div>
                    </div>

                    {/* Bottom Verification Actions */}
                    {selected.verificationStatus === "DIAJUKAN" ? (
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
                            <p className="text-xs text-[#64748b]">
                                Mulai pemeriksaan berkas sebelum memberikan rekomendasi verifikasi.
                            </p>
                            <Button
                                type="button"
                                loading={isSubmitting}
                                leftIcon={Play}
                                onClick={onStartReview}
                            >
                                Mulai Pemeriksaan
                            </Button>
                        </div>
                    ) : selected.verificationStatus === "DALAM_PEMERIKSAAN" ? (
                        <div className="space-y-3 border-t border-[#e2e8f0] pt-4">
                            <TextAreaField
                                aria-label="Catatan pemeriksaan Admin LTMNU"
                                rows={2}
                                size="sm"
                                placeholder="Catatan pemeriksaan (opsional untuk rekomendasi, wajib minimal 5 karakter jika dikembalikan untuk perbaikan)..."
                                value={notes}
                                onChange={(e) => onNotesChange(e.target.value)}
                            />
                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <Button
                                    type="button"
                                    loading={isSubmitting}
                                    leftIcon={Check}
                                    onClick={() => onRecommend("DIREKOMENDASIKAN")}
                                    fullWidth
                                >
                                    Setujui & Rekomendasikan
                                </Button>
                                <Button
                                    type="button"
                                    variant="label"
                                    color="warning"
                                    loading={isSubmitting}
                                    leftIcon={RotateCcw}
                                    onClick={() => onRecommend("PERLU_REVISI")}
                                    fullWidth
                                >
                                    Kembalikan untuk Perbaikan
                                </Button>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-xs text-[#475569]">
                            <span className="flex items-center gap-2 font-medium">
                                <CheckCircle2 className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
                                Status saat ini: {getStatusPill(selected.verificationStatus).label}.
                            </span>
                            <Button
                                type="button"
                                variant="label"
                                color="primary"
                                size="sm"
                                onClick={handleOpenMosqueDetail}
                            >
                                Lihat Riwayat & Detail
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="py-12 text-center text-sm text-[#64748b]">
                    Pilih pendaftaran di sebelah kiri untuk melihat detail verifikasi.
                </div>
            )}
        </section>
    );
}