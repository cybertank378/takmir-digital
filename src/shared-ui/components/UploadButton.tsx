"use client";

import { AlertCircle, Clock, ImagePlus, X } from "lucide-react";
import Image from "next/image";
import {
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PUBLICATION_RULES } from "@/modules/publication/domain/entities/PublicationEntity";
import { validateBatchEvidenceFiles } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import TextAreaField from "@/shared-ui/components/TextAreaField";

export interface EligibleMosqueOption {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly districtName?: string;
}

interface PreviewFileItem {
  readonly id: string;
  readonly file: File;
  readonly previewUrl: string;
}

interface PublicationFormViewProps {
  readonly eligibleMosques: readonly EligibleMosqueOption[];
  readonly isLoadingMosques: boolean;
  readonly isSubmitting: boolean;
  readonly serverError: string | null;
  readonly onClearServerError: () => void;
  readonly onSubmit: (payload: {
    readonly mosqueId: string;
    readonly chronology: string;
    readonly files: readonly File[];
  }) => Promise<void>;
  readonly onCancel: () => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function PublicationFormView({
  eligibleMosques,
  isLoadingMosques,
  isSubmitting,
  serverError,
  onClearServerError,
  onSubmit,
  onCancel,
}: PublicationFormViewProps) {
  const [mosqueId, setMosqueId] = useState("");
  const [chronology, setChronology] = useState("");
  const [items, setItems] = useState<readonly PreviewFileItem[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const itemsRef = useRef<readonly PreviewFileItem[]>([]);
  itemsRef.current = items;

  useEffect(() => {
    return () => {
      for (const item of itemsRef.current) {
        URL.revokeObjectURL(item.previewUrl);
      }
    };
  }, []);

  const currentSubmissionClock = useMemo(() => {
    const now = new Date();
    const slaDue = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const formatter = new Intl.DateTimeFormat("id-ID", {
      dateStyle: "medium",
      timeStyle: "short",
    });
    return {
      submittedLabel: formatter.format(now),
      slaDueLabel: formatter.format(slaDue),
    };
  }, []);

  const appendFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    setLocalError(null);
    onClearServerError();

    const incomingArray = Array.from(incoming);
    const combinedFiles = [...items.map((item) => item.file), ...incomingArray];

    if (combinedFiles.length > PUBLICATION_RULES.MAX_EVIDENCES) {
      setLocalError(
        `Maksimal ${PUBLICATION_RULES.MAX_EVIDENCES} foto bukti per pengajuan. Anda memilih ${combinedFiles.length} foto.`,
      );
      return;
    }

    const validationError = validateBatchEvidenceFiles(combinedFiles);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    const newPreviews: PreviewFileItem[] = incomingArray.map((file, idx) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${idx}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setItems((prev) => [...prev, ...newPreviews]);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    appendFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    appendFiles(event.dataTransfer.files);
  };

  const handleRemoveItem = (id: string) => {
    setLocalError(null);
    onClearServerError();
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const handleFormSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLocalError(null);

    if (!mosqueId) {
      setLocalError("Silakan pilih masjid atau musholla yang sudah terverifikasi.");
      return;
    }

    const trimmedChronology = chronology.trim();
    if (trimmedChronology.length < PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH) {
      setLocalError(
        `Deskripsi kronologi lapangan minimal ${PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH} karakter.`,
      );
      return;
    }

    const files = items.map((item) => item.file);
    const filesError = validateBatchEvidenceFiles(files);
    if (filesError) {
      setLocalError(filesError);
      return;
    }

    await onSubmit({
      mosqueId,
      chronology: trimmedChronology,
      files,
    });
  };

  const activeError = localError ?? serverError;
  const trimmedLength = chronology.trim().length;
  const isChronologyValid =
    trimmedLength >= PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH &&
    trimmedLength <= PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH;

  return (
    <form
      onSubmit={handleFormSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm"
    >
      {/* Banner Info SLA 24 Jam */}
      <div className="border-b border-emerald-100 bg-emerald-50/75 px-6 py-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Standar Validasi Publikasi 1 Hari (24 Jam)
              </p>
              <p className="text-xs text-slate-600">
                Identitas pengaju, tanggal, dan jam tercatat otomatis saat dikirim untuk divalidasi SuperAdmin.
              </p>
            </div>
          </div>
          <div className="rounded-xl border border-emerald-200/80 bg-white px-3 py-2 text-xs">
            <p className="text-slate-500">
              Waktu Pengajuan:{" "}
              <span className="font-semibold text-slate-800">
                {currentSubmissionClock.submittedLabel}
              </span>
            </p>
            <p className="text-slate-500">
              Target Selesai SLA:{" "}
              <span className="font-semibold text-emerald-700">
                {currentSubmissionClock.slaDueLabel}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-6 p-6">
        {activeError ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <span>{activeError}</span>
          </div>
        ) : null}

        {/* 1. Pilih Masjid Terverifikasi */}
        <div>
          <label
            htmlFor="publication-mosque-select"
            className="block text-sm font-semibold text-slate-800"
          >
            Masjid / Musholla Terverifikasi <span className="text-red-600">*</span>
          </label>
          <p className="mt-0.5 text-xs text-slate-500">
            Hanya entitas berstatus TERVERIFIKASI dan belum tayang yang dapat diajukan.
          </p>
          <select
            id="publication-mosque-select"
            value={mosqueId}
            disabled={isLoadingMosques || isSubmitting}
            onChange={(e) => {
              setMosqueId(e.target.value);
              setLocalError(null);
              onClearServerError();
            }}
            className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-xs transition focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 disabled:bg-slate-100"
          >
            <option value="">
              {isLoadingMosques
                ? "Memuat daftar masjid terverifikasi..."
                : "-- Pilih Masjid / Musholla --"}
            </option>
            {eligibleMosques.map((mosque) => (
              <option key={mosque.id} value={mosque.id}>
                [{mosque.ltmnuCode}] {mosque.name}
                {mosque.districtName ? ` — Kec. ${mosque.districtName}` : ""}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Batch Upload Foto Bukti (Minimal 1, Maksimal 3) */}
        <div>
          <div className="flex items-center justify-between">
            <div>
              <label className="block text-sm font-semibold text-slate-800">
                Foto Bukti Lapangan (Batch Upload) <span className="text-red-600">*</span>
              </label>
              <p className="mt-0.5 text-xs text-slate-500">
                Wajib mengunggah minimal 1 dan maksimal 3 foto (JPG, PNG, WEBP, maks. 5 MB/foto).
              </p>
            </div>
            <Badge color={items.length > 0 ? "primary" : "secondary"} variant="soft">
              {items.length} / {PUBLICATION_RULES.MAX_EVIDENCES} Foto
            </Badge>
          </div>

          {items.length < PUBLICATION_RULES.MAX_EVIDENCES ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`mt-2.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${isDragging
                ? "border-emerald-600 bg-emerald-50/70"
                : "border-slate-300 bg-slate-50/60 hover:border-emerald-600/60 hover:bg-emerald-50/35"
                }`}
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                <ImagePlus className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-800">
                Seret & lepas foto ke sini, atau{" "}
                <span className="text-emerald-700 underline">
                  pilih beberapa foto sekaligus
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sisa kuota unggahan: {PUBLICATION_RULES.MAX_EVIDENCES - items.length} foto lagi
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                disabled={isSubmitting}
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          ) : null}

          {items.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-xs"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-200">
                    <Image
                      src={item.previewUrl}
                      alt={`Bukti lapangan ${idx + 1}`}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute left-2.5 top-2.5 rounded-md bg-slate-900/75 px-2 py-0.5 text-[11px] font-semibold text-white backdrop-blur-xs">
                      Foto #{idx + 1}
                    </span>
                    <Button
                      type="button"
                      variant="filled"
                      color="error"
                      size="sm"
                      iconOnly
                      disabled={isSubmitting}
                      leftIcon={X}
                      onClick={() => handleRemoveItem(item.id)}
                      aria-label={`Hapus ${item.file.name}`}
                      className="absolute right-2.5 top-2.5 h-7 w-7 shadow-xs"
                    />
                  </div>
                  <div className="p-2.5">
                    <p
                      className="truncate text-xs font-medium text-slate-800"
                      title={item.file.name}
                    >
                      {item.file.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {formatFileSize(item.file.size)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {/* 3. Deskripsi Kronologi Lapangan */}
        <TextAreaField
          id="publication-chronology"
          variant="custom"
          size="md"
          rows={5}
          value={chronology}
          disabled={isSubmitting}
          minLengthValue={PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH}
          maxLengthValue={PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH}
          showCounter
          success={isChronologyValid}
          label={
            <>
              Deskripsi Kronologi Lapangan <span className="text-red-600">*</span>
            </>
          }
          helperText="Jelaskan secara naratif kronologi verifikasi lapangan, kondisi fisik tempat ibadah, dan pertemuan bersama takmir (minimal 20 karakter)."
          onChange={(e) => {
            setChronology(e.target.value);
            setLocalError(null);
            onClearServerError();
          }}
          placeholder="Contoh: Pada hari Selasa tanggal 8 Desember 2026 pukul 09.30 WIB, tim Admin LTMNU melakukan kunjungan verifikasi faktual ke Masjid Agung..."
        />
      </div>

      {/* Footer Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50/80 px-6 py-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          color="secondary"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Batal
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={isSubmitting}
        >
          Kirim Pengajuan Publikasi
        </Button>
      </div>
    </form>
  );
}