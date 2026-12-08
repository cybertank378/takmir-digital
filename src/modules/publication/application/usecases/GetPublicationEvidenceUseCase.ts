import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PublicationRepositoryPort } from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import { assertCanViewPublication } from "@/modules/publication/domain/policies/PublicationAuthorizationPolicy";
import type {
    PublicationActor,
    PublicationEvidenceRecord,
} from "@/modules/publication/domain/types/PublicationMetadata";

export class GetPublicationEvidenceUseCase {
    constructor(private readonly repository: PublicationRepositoryPort) { }

    async execute(
        actor: PublicationActor,
        evidenceId: string,
    ): Promise<Result<PublicationEvidenceRecord, DomainError>> {
        const authResult = assertCanViewPublication(actor);
        if (!authResult.ok) {
            return authResult;
        }

        const evidence = await this.repository.findEvidenceById(evidenceId);
        if (!evidence) {
            return err(
                new DomainError("NOT_FOUND", "Foto bukti publikasi tidak ditemukan.", 404),
            );
        }

        if (actor.role === "ADMIN_LTMNU") {
            const parent = await this.repository.findById(evidence.publicationRequestId);
            if (!parent || parent.submittedById !== actor.userId) {
                return err(
                    new DomainError(
                        "FORBIDDEN",
                        "Anda tidak memiliki akses ke foto bukti ini.",
                        403,
                    ),
                );
            }
        }

        return ok(evidence);
    }
}