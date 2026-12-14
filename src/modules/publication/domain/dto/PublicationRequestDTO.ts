export interface UploadedEvidenceFileDTO {
    readonly fileName: string;
    readonly mimeType: string;
    readonly sizeBytes: number;
    readonly buffer: Uint8Array;
}

export interface SubmitPublicationRequestDTO {
    readonly mosqueId: string;
    readonly chronology: string;
    readonly files: readonly UploadedEvidenceFileDTO[];
}

export interface ReviewPublicationRequestDTO {
    readonly publicationRequestId: string;
    readonly decision: "DISETUJUI" | "DITOLAK";
    readonly reviewNotes?: string;
}