import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type {
    PublicDocumentRecord,
    PublicMosqueProfileRepositoryPort,
} from "@/modules/portal/domain/interfaces/PublicMosqueProfileRepositoryPort";

export interface GetPublicDocumentInput {
    readonly documentId: string;
}

export class GetPublicDocumentUseCase {
    constructor(
        private readonly repository: PublicMosqueProfileRepositoryPort,
    ) { }

    async execute(
        input: GetPublicDocumentInput,
    ): Promise<Result<PublicDocumentRecord, DomainError>> {
        const cleanedId = input.documentId.trim();

        if (!cleanedId) {
            return err(
                new DomainError("ID dokumen tidak valid.", "BAD_REQUEST", 400),
            );
        }

        const doc = await this.repository.findPublishedDocumentById(cleanedId);

        if (!doc) {
            return err(
                new DomainError(
                    "Dokumen tidak ditemukan atau tidak bersifat publik.",
                    "NOT_FOUND",
                    404,
                ),
            );
        }

        return ok(doc);
    }
}