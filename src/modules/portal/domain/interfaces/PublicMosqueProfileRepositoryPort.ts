import type { PublicMosqueRawRecord } from "@/modules/portal/domain/types/PublicMosqueProfileTypes";

export interface PublicDocumentRecord {
    readonly id: string;
    readonly storageKey: string;
    readonly fileName: string;
    readonly mimeType: string;
}

export interface PublicMosqueProfileRepositoryPort {
    findPublishedByCode(ltmnuCode: string): Promise<PublicMosqueRawRecord | null>;
    findPublishedDocumentById(id: string): Promise<PublicDocumentRecord | null>;
}