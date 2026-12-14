"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface PublicationReviewFormCardProps {
  readonly isSubmitting: boolean;
  readonly serverError: string | null;
  readonly compact?: boolean;
  readonly modalCompact?: boolean;
  readonly onReview: (payload: {
    readonly decision: "DISETUJUI" | "DITOLAK";
    readonly reviewNotes?: string;
  }) => Promise<void>;
}

export function PublicationReviewFormCard({
  isSubmitting,
  serverError,
  compact = false,
  modalCompact = false,
  onReview,
}: PublicationReviewFormCardProps) {
  const [decision, setDecision] = useState<"DISETUJUI" | "DITOLAK">("DISETUJUI");
  const [reviewNotes, setReviewNotes] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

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
    <form
      onSubmit={handleReviewSubmit}
      className="overflow-hidden rounded-2xl border-2 border-emerald-600/30 bg-white shadow-sm"
    >
      <div
        className={`border-b border-emerald-100 bg-emerald-50/75 ${
          modalCompact ? "px-3.5 py-2.5" : "px-5 py-3.5"
        }`}
      >
        <h3 className="text-xs font-bold text-slate-900 sm:text-sm">
          Validasi &amp; Keputusan Publikasi (SuperAdmin)
        </h3>
        {!modalCompact ? (
          <p className="mt-0.5 text-xs text-slate-600">
            Jika disetujui, profil masjid otomatis tayang di portal publik LTMNU.
          </p>
        ) : null}
      </div>

      <div
        className={
          modalCompact ? "space-y-2.5 p-3" : compact ? "space-y-4 p-4" : "space-y-4 p-6"
        }
      >
        {localError ?? serverError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
          >
            {localError ?? serverError}
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <Button
            type="button"
            size={modalCompact ? "sm" : compact ? "md" : "lg"}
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
            size={modalCompact ? "sm" : compact ? "md" : "lg"}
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
          rows={modalCompact ? 2 : 3}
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
                <span className="text-red-600">- (Wajib min. 10 karakter)</span>
              ) : (
                <span className="font-normal text-slate-500">(Opsional)</span>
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

        <div className="flex justify-end pt-0.5">
          <Button
            type="submit"
            size={modalCompact ? "sm" : "md"}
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
  );
}
