"use client";

import Image from "next/image";
import type { MosqueDocumentDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { Badge } from "@/shared-ui/components/Badge";

interface MosqueDocumentsGalleryCardProps {
  readonly documents: readonly MosqueDocumentDTO[];
}

export function MosqueDocumentsGalleryCard({ documents }: MosqueDocumentsGalleryCardProps) {
  return (
    <div className="mt-6 border-t border-[#e2e8f0] pt-4">
      <h3 className="text-sm font-semibold text-[#172b24]">Dokumen Terunggah</h3>
      {documents.length === 0 ? (
        <p className="mt-2 text-xs text-[#64748b]">Belum ada dokumen yang diunggah.</p>
      ) : (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => {
            const fileUrl = `/api/files/${encodeURIComponent(doc.id)}`;
            const isImage = doc.mimeType.startsWith("image/");
            return (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3"
              >
                {isImage ? (
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="relative block h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#e2e8f0] bg-white"
                  >
                    <Image
                      src={fileUrl}
                      alt={doc.fileName}
                      fill
                      unoptimized
                      sizes="56px"
                      className="object-cover"
                    />
                  </a>
                ) : null}
                <div className="min-w-0 flex-1">
                  <Badge variant="info">{doc.category.replaceAll("_", " ")}</Badge>
                  <p
                    className="mt-1 truncate text-xs font-medium text-[#172b24]"
                    title={doc.fileName}
                  >
                    {doc.fileName}
                  </p>
                  <a
                    href={fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-0.5 inline-block text-xs font-semibold text-[#064d36] underline hover:text-[#16734f]"
                  >
                    Lihat Berkas
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
