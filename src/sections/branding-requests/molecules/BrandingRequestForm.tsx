"use client";

import { Clock, Info, Send } from "lucide-react";
import type { FormEvent } from "react";
import type { DomainBrandingRequestType } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { Button } from "@/shared-ui/components/Button";
import Checkbox from "@/shared-ui/components/Checkbox";
import TextField from "@/shared-ui/components/TextField";

export interface BrandingRequestFeedback {
    readonly ok: boolean;
    readonly text: string;
}

interface BrandingRequestOption {
    readonly value: DomainBrandingRequestType;
    readonly title: string;
    readonly description: string;
}

const BRANDING_REQUEST_OPTIONS: readonly BrandingRequestOption[] = [
    {
        value: "QR_CODE_LTMNU",
        title: "Opsi 1. QR Code LTMNU Kota Tangerang",
        description:
            "Permohonan penerbitan QR Code identitas masjid/mushollah oleh LTMNU Kota Tangerang.",
    },
    {
        value: "PLANG_PAPANISASI",
        title: "Opsi 2. QR Code & Plang/Papanisasi Masjid/Mushollah NU",
        description:
            "Permohonan QR Code serta plang atau papanisasi identitas Masjid/Mushollah NU.",
    },
];

interface BrandingRequestFormProps {
    readonly mosqueName: string;
    readonly selectedType: DomainBrandingRequestType;
    readonly onSelectType: (type: DomainBrandingRequestType) => void;
    readonly isSubmitting: boolean;
    readonly feedback: BrandingRequestFeedback | null;
    readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

export function BrandingRequestForm({
    mosqueName,
    selectedType,
    onSelectType,
    isSubmitting,
    feedback,
    onSubmit,
}: BrandingRequestFormProps) {
    return (
        <div className="flex flex-col gap-5">
            <div>
                <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
                    FORMULIR PENGAJUAN
                </span>
                <h2 className="text-lg font-bold text-[#172b24]">
                    Pengajuan QR LTMNU & Plang
                </h2>
                <p className="mt-1 text-sm text-[#64748b]">
                    Formulir permohonan fasilitas identitas masjid/mushollah NU kepada
                    LTMNU Kota Tangerang.
                </p>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-xs leading-relaxed text-amber-950">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
                <div className="space-y-1">
                    <p className="font-bold text-amber-900">
                        Informasi Alur &amp; Waktu Tunggu Pengajuan Papanisasi
                    </p>
                    <p>
                        Setelah Anda mengirim pengajuan, <strong>Admin LTMNU</strong> akan mengambil
                        dokumen pendukung dan foto posisi penempatan plang di lokasi masjid, lalu
                        meneruskannya kepada <strong>Super Admin</strong> untuk proses persetujuan.
                    </p>
                    <p className="flex items-center gap-1.5 text-amber-800">
                        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>
                            Proses ini memiliki <strong>waktu tunggu</strong> sesuai antrean verifikasi
                            lapangan &amp; persetujuan. Setiap perubahan status akan diberitahukan
                            otomatis melalui <strong>WhatsApp</strong> dan <strong>Lonceng Notifikasi</strong>.
                        </span>
                    </p>
                </div>
            </div>

            {feedback ? (
                <div
                    role="alert"
                    className={`rounded-xl border px-4 py-3 text-sm ${feedback.ok
                            ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
                            : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
                        }`}
                >
                    {feedback.text}
                </div>
            ) : null}

            <form onSubmit={onSubmit}>
                <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
                    <h3 className="mb-3 text-[15px] font-bold text-[#244c39]">
                        Identitas Pengajuan
                    </h3>
                    <p className="mb-3.5 text-sm text-[#475569]">
                        Dengan ini kami Takmir
                    </p>

                    <TextField
                        label="Nama Masjid/Mushollah"
                        required
                        value={mosqueName}
                        readOnly
                    />

                    <p className="mt-4 mb-3 text-sm font-semibold text-[#475569]">
                        mengajukan permohonan:
                    </p>

                    <div className="grid gap-3">
                        {BRANDING_REQUEST_OPTIONS.map((option) => {
                            const isSelected = selectedType === option.value;

                            return (
                                <div
                                    key={option.value}
                                    onClick={() => onSelectType(option.value)}
                                    className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${isSelected
                                            ? "border-[#16734f] bg-[#f3faf6]"
                                            : "border-[#e2e8f0] bg-white hover:bg-slate-50"
                                        }`}
                                >
                                    <Checkbox
                                        name="requestType"
                                        value={option.value}
                                        checked={isSelected}
                                        onChange={() => onSelectType(option.value)}
                                        className="mt-0.5"
                                    />
                                    <span className="grid gap-1">
                                        <strong className="text-sm text-[#172b24]">
                                            {option.title}
                                        </strong>
                                        <small className="text-xs text-[#64748b]">
                                            {option.description}
                                        </small>
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
                    <span className="text-xs text-[#64748b]">
                        Kolom bertanda * wajib diisi.
                    </span>
                    <Button
                        type="submit"
                        isLoading={isSubmitting}
                        leftIcon={<Send className="h-4 w-4" strokeWidth={1.75} />}
                    >
                        Kirim Pengajuan
                    </Button>
                </div>
            </form>
        </div>
    );
}