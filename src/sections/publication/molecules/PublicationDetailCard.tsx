"use client";

import { CheckCircle2, Maximize2, X, XCircle } from "lucide-react";
import Image from "next/image";
import { type FormEvent, useState } from "react";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { getPublicationEvidenceUrl } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationDetailField } from "@/sections/publication/atoms/PublicationDetailField";
import {
    PublicationSlaBadge,
    PublicationStatusBadge,
} from "@/sections/publication/atoms/PublicationStatusBadge";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface PublicationDetailCardProps {
    readonly publication: PublicationResponseDTO;
    readonly canReview: boolean;
    readonly isSubmitting: boolean;
    readonly serverError: string | null;
    readonly onReview: (payload: {
        readonly decision: "DISETUJUI" | "DITOLAK";
        readonly reviewNotes?: string;
    }) => Promise<void>;
}

function formatFullDateTime(isoString: string): string {
    return new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "2-digit",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    }).format(new Date(isoString));
}

export function PublicationDetailCard({
    publication,
    canReview,
    isSubmitting,
    serverError,
    onReview,
}: PublicationDetailCardProps) {
    const [decision, setDecision] = useState<"DISETUJUI" | "DITOLAK">("DISETUJUI");
    const [reviewNotes, setReviewNotes] = useState("");
    const [localError, setLocalError] = useState<string | null>(null);
    const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

    const isPendingReview = publication.status === "MENUNGGU_PERSETUJUAN";

    const handleReviewSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setLocalError(null);

        if (decision === "DITOLAK" && reviewNotes.trim().length < 10) {
            setLocalError("Alasan penolakan wajib diisi minimal 10 karakter.");
            return;
        }

        await onReview({
            decision,
            reviewNotes: reviewNotes.trim() || undefined,
        });
    };

    return (
        <div className="space-y-6">
            {/* Header & Metadata Card */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
                <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-6 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                            {publication.mosqueLtmnuCode}
                        </span>
                        <h2 className="mt-2 text-xl font-bold text-slate-900">
                            {publication.mosqueName}
                        </h2>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <PublicationStatusBadge status={publication.status} />
                        <PublicationSlaBadge
                            slaState={publication.slaState}
                            remainingHours={publication.remainingHours}
                        />
                    </div>
                </div>

                <div className="p-6">
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <PublicationDetailField
                            label="Diajukan Oleh (Admin LTMNU)"
                            value={publication.submittedByName}
                        />
                        <PublicationDetailField
                            label="Tanggal & Jam Pengajuan"
                            value={formatFullDateTime(publication.submittedAt)}
                        />
                        <PublicationDetailField
                            label="Target SLA 1 Hari (24 Jam)"
                            value={formatFullDateTime(publication.slaDueAt)}
                        />
                        <PublicationDetailField
                            label="Validator SuperAdmin"
                            value={publication.reviewedByName ?? "Belum divalidasi"}
                            hint={
                                publication.reviewedAt
                                    ? `Diproses: ${formatFullDateTime(publication.reviewedAt)}`
                                    : "Menunggu keputusan SuperAdmin"
                            }
                        />
                    </dl>

                    {/* Deskripsi Kronologi */}
                    <div className="mt-6">
                        <h3 className="text-sm font-semibold text-slate-800">
                            Deskripsi Kronologi Lapangan
                        </h3>
                        <div className="mt-2 whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800">
                            {publication.chronology}
                        </div>
                    </div>

                    {/* Galeri Foto Bukti (1-3 Gambar) */}
                    <div className="mt-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-slate-800">
                                Dokumentasi Foto Bukti ({publication.evidences.length} Foto)
                            </h3>
                            <span className="text-xs text-slate-500">
                                Klik tombol perbesar untuk melihat detail foto
                            </span>
                        </div>

                        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-3">
                            {publication.evidences.map((ev, idx) => {
                                const imgUrl = getPublicationEvidenceUrl(ev.id);
                                return (
                                    <div
                                        key={ev.id}
                                        className="group overflow-hidden rounded-xl border border-slate-200 bg-slate-100 shadow-xs transition hover:border-emerald-600 hover:shadow-md"
                                    >
                                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                                            <Image
                                                src={imgUrl}
                                                alt={ev.fileName}
                                                fill
                                                unoptimized
                                                sizes="(max-width: 640px) 100vw, 33vw"
                                                className="object-cover transition-transform duration-300 group-hover:scale-105"
                                            />
                                            <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-semibold text-white">
                                                Bukti #{idx + 1}
                                            </span>
                                        </div>
                                        <div className="space-y-2.5 bg-white p-3">
                                            <p
                                                className="truncate text-xs font-medium text-slate-800"
                                                title={ev.fileName}
                                            >
                                                {ev.fileName}
                                            </p>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="outline"
                                                color="primary"
                                                fullWidth
                                                leftIcon={Maximize2}
                                                onClick={() => setLightboxUrl(imgUrl)}
                                            >
                                                Perbesar Foto
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Catatan Hasil Review (jika sudah diproses) */}
                    {!isPendingReview && publication.reviewNotes ? (
                        <div
                            className={`mt-6 rounded-2xl border p-4 ${publication.status === "DISETUJUI"
                                    ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                                    : "border-red-200 bg-red-50/70 text-red-900"
                                }`}
                        >
                            <p className="text-xs font-bold uppercase tracking-wider">
                                Catatan Keputusan SuperAdmin
                            </p>
                            <p className="mt-1 text-sm">{publication.reviewNotes}</p>
                        </div>
                    ) : null}
                </div>
            </div>

            {/* Panel Approval SuperAdmin */}
            {canReview && isPendingReview ? (
                <form
                    onSubmit={handleReviewSubmit}
                    className="overflow-hidden rounded-2xl border-2 border-emerald-600/30 bg-white shadow-sm"
                >
                    <div className="border-b border-emerald-100 bg-emerald-50/75 px-6 py-4">
                        <h3 className="text-base font-bold text-slate-900">
                            Validasi &amp; Keputusan Publikasi (SuperAdmin)
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                            Jika disetujui, profil masjid otomatis tayang di portal publik LTMNU.
                        </p>
                    </div>

                    <div className="space-y-4 p-6">
                        {localError ?? serverError ? (
                            <div
                                role="alert"
                                className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                            >
                                {localError ?? serverError}
                            </div>
                        ) : null}

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <Button
                                type="button"
                                size="lg"
                                fullWidth
                                variant={decision === "DISETUJUI" ? "filled" : "outline"}
                                color="primary"
                                leftIcon={CheckCircle2}
                                disabled={isSubmitting}
                                onClick={() => {
                                    setDecision("DISETUJUI");
                                    setLocalError(null);
                                }}
                            >
                                Setujui &amp; Publikasikan
                            </Button>

                            <Button
                                type="button"
                                size="lg"
                                fullWidth
                                variant={decision === "DITOLAK" ? "filled" : "outline"}
                                color="error"
                                leftIcon={XCircle}
                                disabled={isSubmitting}
                                onClick={() => {
                                    setDecision("DITOLAK");
                                    setLocalError(null);
                                }}
                            >
                                Tolak Pengajuan
                            </Button>
                        </div>

                        <TextAreaField
                            key={decision}
                            id="superadmin-review-notes"
                            variant="custom"
                            size="md"
                            rows={3}
                            value={reviewNotes}
                            disabled={isSubmitting}
                            minLengthValue={decision === "DITOLAK" ? 10 : undefined}
                            maxLengthValue={2000}
                            showCounter
                            error={localError ?? serverError ?? undefined}
                            label={
                                <>
                                    Catatan Validasi{" "}
                                    {decision === "DITOLAK" ? (
                                        <span className="text-red-600">
                                            * (Wajib min. 10 karakter)
                                        </span>
                                    ) : (
                                        <span className="font-normal text-slate-500">
                                            (Opsional)
                                        </span>
                                    )}
                                </>
                            }
                            helperText={
                                decision === "DISETUJUI"
                                    ? "Bukti foto & kronologi valid. Profil akan langsung dipublikasikan."
                                    : "Jelaskan kekurangan bukti foto atau kronologi agar Admin LTMNU dapat memperbaiki."
                            }
                            onChange={(e) => {
                                setReviewNotes(e.target.value);
                                setLocalError(null);
                            }}
                            placeholder={
                                decision === "DISETUJUI"
                                    ? "Contoh: Bukti dokumentasi lapangan dan kronologi verifikasi sudah lengkap dan sesuai."
                                    : "Contoh: Foto tampak depan belum menunjukkan papan nama masjid dengan jelas, mohon unggah ulang."
                            }
                        />

                        <div className="flex justify-end pt-2">
                            <Button
                                type="submit"
                                variant="filled"
                                color={decision === "DISETUJUI" ? "primary" : "error"}
                                isLoading={isSubmitting}
                                disabled={isSubmitting}
                            >
                                {decision === "DISETUJUI"
                                    ? "Konfirmasi Setujui Publikasi"
                                    : "Konfirmasi Tolak Pengajuan"}
                            </Button>
                        </div>
                    </div>
                </form>
            ) : null}

            {/* Modal Preview Foto Fullscreen */}
            {lightboxUrl ? (
                <div
                    role="dialog"
                    aria-modal="true"
                    onClick={() => setLightboxUrl(null)}
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative overflow-hidden rounded-2xl bg-slate-900 shadow-2xl"
                    >
                        <Button
                            type="button"
                            size="sm"
                            variant="filled"
                            color="secondary"
                            rightIcon={X}
                            onClick={() => setLightboxUrl(null)}
                            className="absolute right-3 top-3 z-10 bg-black/70 text-white hover:bg-black"
                        >
                            Tutup
                        </Button>
                        <div className="relative h-[75vh] w-[85vw] max-w-4xl">
                            <Image
                                src={lightboxUrl}
                                alt="Pratinjau penuh bukti publikasi"
                                fill
                                unoptimized
                                sizes="85vw"
                                className="object-contain"
                            />
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}