"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import type {
    DomainDocumentCategory,
    MosqueDocumentDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { UploadButton } from "@/shared-ui/components/UploadButton";

const DOCUMENT_SLOTS: readonly {
    readonly category: DomainDocumentCategory;
    readonly label: string;
    readonly required?: boolean;
}[] = [
        { category: "FOTO_UTAMA", label: "Foto Utama Masjid / Musholla", required: true },
        { category: "LOGO_MASJID", label: "Logo Masjid", required: true },
        { category: "FOTO_PENGURUS_TAKMIR", label: "Foto Pengurus Takmir" },
    ];

interface MosqueProfileStep4DocumentationProps {
    readonly documents: readonly MosqueDocumentDTO[];
    readonly onUpload: (
        category: DomainDocumentCategory,
        file: File,
        onProgress: (percent: number) => void,
    ) => Promise<void>;
    readonly onPrev: () => void;
    readonly onNext: () => void;
}

export function MosqueProfileStep4Documentation({
    documents,
    onUpload,
    onPrev,
    onNext,
}: MosqueProfileStep4DocumentationProps) {
    return (
        <Card
            title="Bagian 4: Dokumentasi Masjid"
            subtitle="Unggah foto JPG, PNG, atau WebP (maks. 5 MB). File disimpan secara privat."
        >
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {DOCUMENT_SLOTS.map((slot) => {
                    const latestDoc = documents.find((d) => d.category === slot.category);

                    return (
                        <div
                            key={slot.category}
                            className="flex flex-col justify-between gap-3 rounded-lg border border-[#e2e8f0] p-4"
                        >
                            <div>
                                <p className="text-sm font-semibold text-[#172b24]">
                                    {slot.label}
                                    {slot.required ? <span className="ml-1 text-[#b91c1c]">*</span> : null}
                                </p>

                                {latestDoc ? (
                                    <div className="mt-3 flex items-start gap-3">
                                        <a
                                            href={`/api/files/${latestDoc.id}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="block h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-[#e2e8f0] bg-[#f4f7f5]"
                                        >
                                            <img
                                                src={`/api/files/${latestDoc.id}`}
                                                alt={slot.label}
                                                className="h-full w-full object-cover transition-transform hover:scale-105"
                                            />
                                        </a>

                                        <div className="min-w-0 flex-1 text-xs text-[#16734f]">
                                            <p className="truncate font-medium" title={latestDoc.fileName}>
                                                {latestDoc.fileName}
                                            </p>
                                            <a
                                                href={`/api/files/${latestDoc.id}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-1 inline-block font-semibold underline hover:text-[#115a3d]"
                                            >
                                                Lihat Berkas
                                            </a>
                                        </div>
                                    </div>
                                ) : (
                                    <p className="mt-1 text-xs text-[#64748b]">Belum ada foto diunggah.</p>
                                )}
                            </div>

                            <UploadButton
                                hasImage={Boolean(latestDoc)}
                                accept="image/jpeg,image/png,image/webp"
                                label={latestDoc ? "Ubah Foto" : "Pilih Foto"}
                                onUpload={(file, onProgress) => onUpload(slot.category, file, onProgress)}
                            />
                        </div>
                    );
                })}
            </div>

            <div className="mt-4 flex flex-wrap justify-between gap-2">
                <Button
                    variant="outline"
                    onClick={onPrev}
                    leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                >
                    Sebelumnya
                </Button>
                <Button
                    variant="outline"
                    onClick={onNext}
                    leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                >
                    Selanjutnya
                </Button>
            </div>
        </Card>
    );
}