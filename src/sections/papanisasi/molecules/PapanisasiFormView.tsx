"use client";

import { AlertCircle, Clock, Send, Signpost } from "lucide-react";
import { type SubmitEvent, useCallback, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import { PAPANISASI_RULES } from "@/modules/papanisasi/domain/entities/PapanisasiEntity";
import type { EligiblePapanisasiMosqueDTO } from "@/modules/papanisasi/presentation/hooks/usePapanisasiApi";
import { Button } from "@/shared-ui/components/Button";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import { MultipleImageUpload } from "@/shared-ui/components/MultipleImageUpload";
import SelectField from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface PapanisasiDraftValues {
  readonly mosqueId: string;
  readonly positionDescription: string;
  readonly fileNames: readonly string[];
}

const EMPTY_PAPANISASI_DRAFT: PapanisasiDraftValues = {
  mosqueId: "",
  positionDescription: "",
  fileNames: [],
};

interface PapanisasiFormViewProps {
  readonly eligibleMosques: readonly EligiblePapanisasiMosqueDTO[];
  readonly isLoadingMosques: boolean;
  readonly isSubmitting: boolean;
  readonly serverError: string | null;
  readonly onClearServerError: () => void;
  readonly onSubmit: (payload: {
    readonly mosqueId: string;
    readonly positionDescription: string;
    readonly files: readonly File[];
  }) => Promise<boolean>;
}

export function PapanisasiFormView({
  eligibleMosques,
  isLoadingMosques,
  isSubmitting,
  serverError,
  onClearServerError,
  onSubmit,
}: PapanisasiFormViewProps) {
  const [mosqueId, setMosqueId] = useState("");
  const [positionDescription, setPositionDescription] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);

  const papanisasiDraftValues = useMemo<PapanisasiDraftValues>(
    () => ({
      mosqueId,
      positionDescription,
      fileNames: files.map((file) => file.name),
    }),
    [mosqueId, positionDescription, files],
  );

  const handleRestorePapanisasiDraft = useCallback((restored: PapanisasiDraftValues) => {
    setMosqueId(restored.mosqueId);
    setPositionDescription(restored.positionDescription);
  }, []);

  const papanisasiDraft = useFormDraft({
    formKey: "papanisasi-create",
    values: papanisasiDraftValues,
    initialValues: EMPTY_PAPANISASI_DRAFT,
    onRestore: handleRestorePapanisasiDraft,
  });

  const handleFormSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    if (!mosqueId) {
      setLocalError("Silakan pilih masjid atau musholla yang sudah terverifikasi.");
      return;
    }

    if (files.length < PAPANISASI_RULES.MIN_PHOTOS) {
      setLocalError("Wajib mengunggah minimal 1 foto posisi penempatan plang masjid.");
      return;
    }

    if (files.length > PAPANISASI_RULES.MAX_PHOTOS) {
      setLocalError(
        `Maksimal ${PAPANISASI_RULES.MAX_PHOTOS} foto posisi penempatan plang yang dapat diunggah.`,
      );
      return;
    }

    for (const file of files) {
      if (!(PAPANISASI_RULES.ALLOWED_MIME_TYPES as readonly string[]).includes(file.type)) {
        setLocalError(`Format file "${file.name}" harus JPG, PNG, atau WEBP.`);
        return;
      }
      if (file.size > PAPANISASI_RULES.MAX_FILE_SIZE_BYTES) {
        setLocalError(`Ukuran file "${file.name}" melebihi batas maksimal 5 MB.`);
        return;
      }
    }

    const trimmedDesc = positionDescription.trim();
    if (trimmedDesc.length < PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH) {
      setLocalError(
        `Keterangan posisi penempatan plang minimal ${PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH} karakter.`,
      );
      return;
    }

    const ok = await onSubmit({
      mosqueId,
      positionDescription: trimmedDesc,
      files,
    });

    if (ok) {
      await papanisasiDraft.clearDraft();
      setMosqueId("");
      setPositionDescription("");
      setFiles([]);
      setLocalError(null);
    }
  };

  const activeError = localError ?? serverError;
  const trimmedLen = positionDescription.trim().length;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs"
    >
      <div className="border-b border-emerald-100 bg-emerald-50/70 px-6 py-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#064d36] text-white">
            <Signpost className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Formulir Pengajuan Papanisasi (Plang Masjid)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600">
              Unggah foto lokasi/posisi penempatan plang masjid beserta keterangan posisi untuk
              ditelaah dan disetujui oleh Super Admin LTMNU.
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-amber-100 bg-amber-50/75 px-6 py-3.5">
        <div className="flex items-start gap-2.5 text-xs leading-relaxed text-amber-950">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
          <p>
            <strong>Informasi Alur &amp; Waktu Tunggu:</strong> Pengajuan ini menindaklanjuti
            permohonan Pengurus Masjid setelah dokumen dan foto posisi plang diambil di lapangan.
            Proses persetujuan oleh <strong>Super Admin</strong> memiliki{" "}
            <strong>waktu tunggu</strong> sesuai antrean telaah. Pemberitahuan status akan dikirim
            otomatis melalui <strong>WhatsApp</strong> dan <strong>Lonceng Notifikasi</strong>{" "}
            kepada Super Admin serta Pengurus Masjid agar tidak terjadi perbedaan persepsi.
          </p>
        </div>
      </div>

      <div className="space-y-6 p-6">
        <DraftStatusBar
          status={papanisasiDraft.status}
          lastSavedAt={papanisasiDraft.lastSavedAt}
          isOffline={papanisasiDraft.isOffline}
          pendingDraft={papanisasiDraft.pendingDraft}
          onRestore={papanisasiDraft.restoreDraft}
          onDiscard={papanisasiDraft.discardDraft}
        />

        {activeError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{activeError}</span>
          </div>
        ) : null}

        <SelectField
          id="papanisasi-mosque-select"
          label={
            <>
              Masjid / Musholla Terverifikasi <span className="text-red-600">*</span>
            </>
          }
          helperText="Hanya masjid/musholla berstatus TERVERIFIKASI yang dapat diajukan papanisasi."
          value={mosqueId}
          disabled={isLoadingMosques || isSubmitting}
          onChange={(e) => {
            setMosqueId(e.target.value);
            setLocalError(null);
            onClearServerError();
          }}
          placeholder={
            isLoadingMosques
              ? "Memuat daftar masjid terverifikasi..."
              : "-- Pilih Masjid / Musholla --"
          }
          options={eligibleMosques.map((mosque) => ({
            value: mosque.id,
            label: `[${mosque.ltmnuCode}] ${mosque.name}${mosque.districtName ? ` — Kec. ${mosque.districtName}` : ""}`,
          }))}
        />

        <MultipleImageUpload
          label="Foto Posisi Penempatan Plang"
          helperText="Unggah minimal 1 dan maksimal 3 foto titik rencana pemasangan plang (JPG, PNG, WEBP, maks 5 MB/foto)."
          required
          value={files}
          disabled={isSubmitting}
          minFiles={PAPANISASI_RULES.MIN_PHOTOS}
          maxFiles={PAPANISASI_RULES.MAX_PHOTOS}
          maxFileSizeBytes={PAPANISASI_RULES.MAX_FILE_SIZE_BYTES}
          acceptedMimeTypes={PAPANISASI_RULES.ALLOWED_MIME_TYPES}
          onChange={(nextFiles) => {
            setFiles(nextFiles);
            setLocalError(null);
            onClearServerError();
          }}
        />

        <TextAreaField
          id="papanisasi-position-description"
          label={
            <>
              Keterangan Posisi Penempatan Plang <span className="text-red-600">*</span>
            </>
          }
          placeholder="Contoh: Plang akan dipasang di sisi kanan gerbang utama menghadap Jalan Raya, berjarak 2 meter dari pagar depan agar mudah terlihat jamaah..."
          rows={4}
          value={positionDescription}
          disabled={isSubmitting}
          onChange={(e) => {
            setPositionDescription(e.target.value);
            setLocalError(null);
            onClearServerError();
          }}
          helperText={`Minimal ${PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH} karakter (${trimmedLen}/${PAPANISASI_RULES.MAX_DESCRIPTION_LENGTH}).`}
        />

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <Button
            type="submit"
            variant="filled"
            color="primary"
            loading={isSubmitting}
            leftIcon={Send}
          >
            Kirim Pengajuan Papanisasi
          </Button>
        </div>
      </div>
    </form>
  );
}
