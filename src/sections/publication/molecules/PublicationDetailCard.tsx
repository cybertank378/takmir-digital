"use client";

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { getPublicationEvidenceUrl } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationDetailField } from "@/sections/publication/atoms/PublicationDetailField";
import {
  PublicationSlaBadge,
  PublicationStatusBadge,
} from "@/sections/publication/atoms/PublicationStatusBadge";
import { PublicationReviewFormCard } from "@/sections/publication/molecules/PublicationReviewFormCard";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";

interface PublicationDetailCardProps {
  readonly publication: PublicationResponseDTO;
  readonly canReview: boolean;
  readonly isSubmitting: boolean;
  readonly serverError: string | null;
  readonly compact?: boolean;
  readonly modalCompact?: boolean;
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
  compact = false,
  modalCompact = false,
  onReview,
}: PublicationDetailCardProps) {
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const isPendingReview = publication.status === "MENUNGGU_PERSETUJUAN";

  return (
    <div className={modalCompact ? "space-y-2.5" : "space-y-4"}>
      <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
        {!compact ? (
          <div className="flex flex-col gap-4 border-b border-slate-200 bg-slate-50/70 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-block rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                {publication.mosqueLtmnuCode}
              </span>
              <h2 className="mt-2 text-xl font-bold text-slate-900">{publication.mosqueName}</h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <PublicationStatusBadge status={publication.status} />
              <PublicationSlaBadge
                slaState={publication.slaState}
                remainingHours={publication.remainingHours}
              />
            </div>
          </div>
        ) : (
          <div
            className={`flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/70 ${
              modalCompact ? "px-3 py-2" : "px-4 py-3"
            }`}
          >
            <span className="text-xs font-semibold text-slate-700">
              Informasi SLA &amp; Status Validasi
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <PublicationStatusBadge status={publication.status} />
              <PublicationSlaBadge
                slaState={publication.slaState}
                remainingHours={publication.remainingHours}
              />
            </div>
          </div>
        )}

        <div className={modalCompact ? "p-3" : compact ? "p-4" : "p-6"}>
          <dl
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              modalCompact ? "gap-2" : compact ? "gap-3.5" : "gap-4 lg:grid-cols-4"
            }`}
          >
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

          {!compact ? (
            <>
              <div className="mt-6">
                <h3 className="text-sm font-semibold text-slate-800">
                  Deskripsi Kronologi Lapangan
                </h3>
                <div className="mt-2 whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800">
                  {publication.chronology}
                </div>
              </div>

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
            </>
          ) : null}

          {!isPendingReview && publication.reviewNotes ? (
            <div
              className={`mt-3 rounded-xl border p-3 ${
                publication.status === "DISETUJUI"
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-red-200 bg-red-50/70 text-red-900"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-wider">
                Catatan Keputusan SuperAdmin
              </p>
              <p className="mt-1 text-xs sm:text-sm">{publication.reviewNotes}</p>
            </div>
          ) : null}
        </div>
      </div>

      {canReview && isPendingReview ? (
        <PublicationReviewFormCard
          isSubmitting={isSubmitting}
          serverError={serverError}
          compact={compact}
          modalCompact={modalCompact}
          onReview={onReview}
        />
      ) : null}

      <Modal
        open={Boolean(lightboxUrl)}
        onClose={() => setLightboxUrl(null)}
        title="Pratinjau Foto Bukti Publikasi"
        size="xl"
        cancelText="Tutup"
      >
        {lightboxUrl ? (
          <div className="relative h-[70vh] w-full overflow-hidden rounded-xl bg-slate-950">
            <Image
              src={lightboxUrl}
              alt="Pratinjau penuh bukti publikasi"
              fill
              unoptimized
              sizes="85vw"
              className="object-contain"
            />
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
