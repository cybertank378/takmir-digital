"use client";

import { AlertCircle, Clock } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import { PUBLICATION_RULES } from "@/modules/publication/domain/entities/PublicationEntity";
import { validateBatchEvidenceFiles } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { Button } from "@/shared-ui/components/Button";
import { MultipleImageUpload } from "@/shared-ui/components/MultipleImageUpload";
import TextAreaField from "@/shared-ui/components/TextAreaField";

export interface EligibleMosqueOption {
    readonly id: string;
    readonly ltmnuCode: string;
    readonly name: string;
    readonly districtName?: string;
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
    const [files, setFiles] = useState<File[]>([]);
    const [localError, setLocalError] = useState<string | null>(null);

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
                <MultipleImageUpload
                    label="Foto Bukti Lapangan (Batch Upload)"
                    helperText="Wajib mengunggah minimal 1 dan maksimal 3 foto dokumentasi lapangan."
                    required
                    value={files}
                    disabled={isSubmitting}
                    minFiles={PUBLICATION_RULES.MIN_EVIDENCES}
                    maxFiles={PUBLICATION_RULES.MAX_EVIDENCES}
                    maxFileSizeBytes={PUBLICATION_RULES.MAX_FILE_SIZE_BYTES}
                    acceptedMimeTypes={PUBLICATION_RULES.ALLOWED_MIME_TYPES}
                    onChange={(nextFiles) => {
                        setFiles(nextFiles);
                        setLocalError(null);
                        onClearServerError();
                    }}
                />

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