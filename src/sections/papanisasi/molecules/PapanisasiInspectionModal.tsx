"use client";

import { AlertCircle, Check, ChevronLeft, ChevronRight, RotateCcw, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { PapanisasiReviewDecision } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import { PAPANISASI_RULES } from "@/modules/papanisasi/domain/entities/PapanisasiEntity";
import { PapanisasiStatusBadge } from "@/sections/papanisasi/atoms/PapanisasiStatusBadge";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface PapanisasiInspectionModalProps {
  readonly item: PapanisasiResponseDTO | null;
  readonly isOpen: boolean;
  readonly canReview: boolean;
  readonly isSubmitting: boolean;
  readonly serverError: string | null;
  readonly onClose: () => void;
  readonly onReview: (payload: {
    readonly decision: PapanisasiReviewDecision;
    readonly reviewNotes?: string;
  }) => Promise<void>;
}

export function PapanisasiInspectionModal({
  item,
  isOpen,
  canReview,
  isSubmitting,
  serverError,
  onClose,
  onReview,
}: PapanisasiInspectionModalProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [reviewNotes, setReviewNotes] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen && !item?.id) return;
    setActiveSlide(0);
    setReviewNotes("");
    setLocalError(null);
  }, [item?.id, isOpen]);

  const photos = item?.photos ?? [];
  const totalSlides = photos.length;
  const activePhoto = photos[activeSlide] ?? null;

  const canAct =
    canReview &&
    item !== null &&
    (item.status === "MENUNGGU_PERSETUJUAN" || item.status === "PERLU_REVISI");

  const handleDecision = async (decision: PapanisasiReviewDecision) => {
    setLocalError(null);
    const trimmed = reviewNotes.trim();
    if (
      (decision === "PERLU_REVISI" || decision === "DITOLAK") &&
      trimmed.length < PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH
    ) {
      setLocalError(
        `Catatan wajib diisi minimal ${PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH} karakter untuk keputusan ${decision === "PERLU_REVISI" ? "revisi" : "penolakan"}.`,
      );
      return;
    }

    await onReview({
      decision,
      reviewNotes: trimmed || undefined,
    });
  };

  const activeError = localError ?? serverError;

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={item ? `Detail Papanisasi — ${item.mosqueName}` : "Detail Pengajuan Papanisasi"}
      size="lg"
    >
      {item ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <p className="text-sm font-bold text-slate-900">{item.mosqueName}</p>
              <p className="text-xs text-slate-500">
                <span className="font-mono font-semibold text-emerald-700">
                  {item.mosqueLtmnuCode}
                </span>{" "}
                · Kec. {item.mosqueDistrictName} · Pengaju: {item.submittedByName}
              </p>
            </div>
            <PapanisasiStatusBadge status={item.status} />
          </div>

          {/* Carousel Foto Posisi Penempatan Plang */}
          <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-950/95">
            <div className="relative flex h-72 items-center justify-center sm:h-80">
              {activePhoto ? (
                <Image
                  src={activePhoto.url}
                  alt={activePhoto.fileName || `Foto posisi plang ${activeSlide + 1}`}
                  fill
                  unoptimized
                  className="object-contain"
                />
              ) : (
                <p className="text-xs text-slate-400">Tidak ada foto posisi plang.</p>
              )}
            </div>

            {totalSlides > 1 ? (
              <>
                <Button
                  type="button"
                  iconOnly
                  shape="circle"
                  size="sm"
                  variant="filled"
                  color="secondary"
                  leftIcon={ChevronLeft}
                  aria-label="Foto sebelumnya"
                  onClick={() => setActiveSlide((prev) => (prev - 1 + totalSlides) % totalSlides)}
                  className="absolute top-1/2 left-2.5 -translate-y-1/2 bg-white/90 text-slate-800 hover:bg-white"
                />
                <Button
                  type="button"
                  iconOnly
                  shape="circle"
                  size="sm"
                  variant="filled"
                  color="secondary"
                  leftIcon={ChevronRight}
                  aria-label="Foto berikutnya"
                  onClick={() => setActiveSlide((prev) => (prev + 1) % totalSlides)}
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 bg-white/90 text-slate-800 hover:bg-white"
                />
              </>
            ) : null}
          </div>

          {totalSlides > 1 ? (
            <div className="flex items-center justify-center gap-1.5">
              {photos.map((photo, idx) => (
                <Button
                  key={photo.id}
                  type="button"
                  variant="ghost"
                  onClick={() => setActiveSlide(idx)}
                  aria-label={`Lihat foto ke-${idx + 1}`}
                  className={`h-2 min-w-0 rounded-full p-0 ${
                    idx === activeSlide
                      ? "w-6 bg-emerald-600 hover:bg-emerald-600"
                      : "w-2 bg-slate-300 hover:bg-slate-400"
                  }`}
                />
              ))}
            </div>
          ) : null}

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Keterangan Posisi Penempatan Plang
            </h4>
            <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-800">
              {item.positionDescription}
            </p>
          </div>

          {item.reviewNotes ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-900">
              <p className="font-bold">Catatan Review ({item.reviewedByName ?? "Super Admin"}):</p>
              <p className="mt-1 whitespace-pre-line">{item.reviewNotes}</p>
            </div>
          ) : null}

          {activeError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-800"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
              <span>{activeError}</span>
            </div>
          ) : null}

          {canAct ? (
            <div className="space-y-3 border-t border-slate-200 pt-4">
              <TextAreaField
                id="papanisasi-review-notes"
                label="Catatan Persetujuan / Revisi / Penolakan"
                rows={3}
                size="sm"
                placeholder="Opsional jika disetujui; wajib minimal 5 karakter jika meminta revisi atau menolak..."
                value={reviewNotes}
                disabled={isSubmitting}
                onChange={(e) => {
                  setReviewNotes(e.target.value);
                  setLocalError(null);
                }}
              />

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <Button
                  type="button"
                  variant="filled"
                  color="primary"
                  size="sm"
                  fullWidth
                  loading={isSubmitting}
                  leftIcon={Check}
                  onClick={() => void handleDecision("DISETUJUI")}
                >
                  Disetujui
                </Button>
                <Button
                  type="button"
                  variant="label"
                  color="warning"
                  size="sm"
                  fullWidth
                  loading={isSubmitting}
                  leftIcon={RotateCcw}
                  onClick={() => void handleDecision("PERLU_REVISI")}
                >
                  Revisi
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  color="error"
                  size="sm"
                  fullWidth
                  loading={isSubmitting}
                  leftIcon={X}
                  onClick={() => void handleDecision("DITOLAK")}
                >
                  Ditolak
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-slate-500">Memuat detail papanisasi...</p>
      )}
    </Modal>
  );
}
