"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { getPublicationEvidenceUrl } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationDetailCard } from "@/sections/publication/molecules/PublicationDetailCard";
import { Button } from "@/shared-ui/components/Button";

interface PublicationInspectionModalProps {
    readonly publication: PublicationResponseDTO | null;
    readonly isOpen: boolean;
    readonly canReview: boolean;
    readonly isSubmitting: boolean;
    readonly serverError: string | null;
    readonly onClose: () => void;
    readonly onReview: (payload: {
        readonly decision: "DISETUJUI" | "DITOLAK";
        readonly reviewNotes?: string;
    }) => Promise<void>;
}

export function PublicationInspectionModal({
    publication,
    isOpen,
    canReview,
    isSubmitting,
    serverError,
    onClose,
    onReview,
}: PublicationInspectionModalProps) {
    const [activeSlide, setActiveSlide] = useState(0);

    const evidences = publication?.evidences ?? [];
    const totalSlides = evidences.length;

    useEffect(() => {
        setActiveSlide(0);
    }, [publication?.id]);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                onClose();
            } else if (event.key === "ArrowLeft" && totalSlides > 1) {
                setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
            } else if (event.key === "ArrowRight" && totalSlides > 1) {
                setActiveSlide((prev) => (prev + 1) % totalSlides);
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isOpen, onClose, totalSlides]);

    if (!isOpen || !publication) {
        return null;
    }

    const safeIndex = totalSlides > 0 ? activeSlide % totalSlides : 0;
    const currentEvidence = evidences[safeIndex];

    const handlePrev = () => {
        if (totalSlides <= 1) return;
        setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides);
    };

    const handleNext = () => {
        if (totalSlides <= 1) return;
        setActiveSlide((prev) => (prev + 1) % totalSlides);
    };

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-label={`Pemeriksaan pengajuan ${publication.mosqueName}`}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-3 backdrop-blur-2xs"
            onClick={onClose}
        >
            <div
                className="w-full max-w-6xl overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-xl sm:p-5"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header Modal */}
                <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-2.5">
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-semibold text-emerald-700">
                                {publication.mosqueLtmnuCode}
                            </span>
                            <span className="text-xs text-slate-400">•</span>
                            <span className="truncate text-xs text-slate-500">
                                Diajukan oleh {publication.submittedByName}
                            </span>
                        </div>
                        <h2 className="truncate text-base font-bold text-slate-900 sm:text-lg">
                            {publication.mosqueName}
                        </h2>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        color="secondary"
                        size="sm"
                        onClick={onClose}
                        aria-label="Tutup modal pemeriksaan"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>

                {/* Konten 2 Kolom Ke Samping Tanpa Scroll */}
                <div className="mt-3.5 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-stretch">
                    {/* Kolom Kiri: Slider Foto Bukti */}
                    <div className="flex flex-col justify-between gap-2 lg:col-span-6">
                        <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-semibold text-slate-800 sm:text-sm">
                                Foto Bukti ({totalSlides > 0 ? `${safeIndex + 1} / ${totalSlides}` : "0"})
                            </h3>
                            {currentEvidence?.fileName ? (
                                <span className="max-w-[220px] truncate text-xs text-slate-500">
                                    {currentEvidence.fileName}
                                </span>
                            ) : null}
                        </div>

                        {totalSlides === 0 ? (
                            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-xs text-slate-500">
                                Tidak ada foto bukti kunjungan.
                            </div>
                        ) : (
                            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950">
                                <div
                                    className="flex transition-transform duration-300 ease-out"
                                    style={{ transform: `translateX(-${safeIndex * 100}%)` }}
                                >
                                    {evidences.map((evidence, idx) => (
                                        <div
                                            key={evidence.id || `${publication.id}-slide-${idx}`}
                                            className="flex h-60 w-full shrink-0 items-center justify-center sm:h-72"
                                        >
                                            <img
                                                src={getPublicationEvidenceUrl(evidence.id)}
                                                alt={evidence.fileName || `Foto bukti ${idx + 1}`}
                                                className="h-full w-full object-contain"
                                            />
                                        </div>
                                    ))}
                                </div>

                                {totalSlides > 1 ? (
                                    <>
                                        <Button
                                            type="button"
                                            size="sm"
                                            shape="circle"
                                            iconOnly
                                            variant="filled"
                                            color="secondary"
                                            leftIcon={ChevronLeft}
                                            onClick={handlePrev}
                                            aria-label="Geser foto ke kiri"
                                            className="absolute left-2.5 top-1/2 h-8 w-8 -translate-y-1/2 bg-white/90 text-slate-800 shadow-sm hover:bg-white"
                                        />

                                        <Button
                                            type="button"
                                            size="sm"
                                            shape="circle"
                                            iconOnly
                                            variant="filled"
                                            color="secondary"
                                            leftIcon={ChevronRight}
                                            onClick={handleNext}
                                            aria-label="Geser foto ke kanan"
                                            className="absolute right-2.5 top-1/2 h-8 w-8 -translate-y-1/2 bg-white/90 text-slate-800 shadow-sm hover:bg-white"
                                        />
                                    </>
                                ) : null}
                            </div>
                        )}

                        {totalSlides > 1 ? (
                            <div className="flex items-center justify-center gap-2 pt-0.5">
                                {evidences.map((evidence, idx) => {
                                    const active = idx === safeIndex;
                                    return (
                                        <Button
                                            key={evidence.id || `dot-${idx}`}
                                            type="button"
                                            variant="ghost"
                                            onClick={() => setActiveSlide(idx)}
                                            aria-label={`Lihat foto ke-${idx + 1}`}
                                            className={`h-2 min-w-0 rounded-full p-0 ${active
                                                    ? "w-6 bg-emerald-600 hover:bg-emerald-600"
                                                    : "w-2 bg-slate-300 hover:bg-slate-400"
                                                }`}
                                        />
                                    );
                                })}
                            </div>
                        ) : null}
                    </div>

                    {/* Kolom Kanan: Kronologi & Form Keputusan */}
                    <div className="flex flex-col justify-between gap-3 lg:col-span-6">
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
                            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-600">
                                Kronologi Kunjungan Lapangan
                            </h3>
                            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-slate-800 sm:text-sm">
                                {publication.chronology}
                            </p>
                        </div>

                        <PublicationDetailCard
                            publication={publication}
                            canReview={canReview}
                            isSubmitting={isSubmitting}
                            serverError={serverError}
                            compact
                            modalCompact
                            onReview={onReview}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}