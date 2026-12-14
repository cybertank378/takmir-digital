import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";

export function assertCanSubmitPublication(
    actor: PublicationActor,
): Result<void, DomainError> {
    if (actor.role !== "ADMIN_LTMNU") {
        return err(
            new DomainError(
                "FORBIDDEN",
                "Hanya Admin LTMNU yang dapat mengajukan publikasi.",
                403,
            ),
        );
    }
    return ok(undefined);
}

export function assertCanReviewPublication(
    actor: PublicationActor,
): Result<void, DomainError> {
    if (actor.role !== "SUPER_ADMIN") {
        return err(
            new DomainError(
                "FORBIDDEN",
                "Hanya SuperAdmin yang dapat memvalidasi dan menyetujui publikasi.",
                403,
            ),
        );
    }
    return ok(undefined);
}

export function assertCanViewPublication(
    actor: PublicationActor,
): Result<void, DomainError> {
    if (actor.role !== "SUPER_ADMIN" && actor.role !== "ADMIN_LTMNU") {
        return err(
            new DomainError(
                "FORBIDDEN",
                "Anda tidak memiliki akses ke modul pengajuan publikasi.",
                403,
            ),
        );
    }
    return ok(undefined);
}