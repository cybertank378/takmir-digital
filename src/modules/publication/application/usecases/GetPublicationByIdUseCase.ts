import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import type { PublicationRepositoryPort } from "@/modules/publication/domain/interfaces/PublicationInterfaces";
import { mapPublicationToDTO } from "@/modules/publication/domain/mappers/PublicationMapper";
import { assertCanViewPublication } from "@/modules/publication/domain/policies/PublicationAuthorizationPolicy";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";
import { assertMosqueInAdminScope } from "@/security/Permissions";

export class GetPublicationByIdUseCase {
  constructor(private readonly repository: PublicationRepositoryPort) {}

  async execute(
    actor: PublicationActor,
    id: string,
  ): Promise<Result<PublicationResponseDTO, DomainError>> {
    const authResult = assertCanViewPublication(actor);
    if (!authResult.ok) {
      return authResult;
    }

    const record = await this.repository.findById(id);
    if (!record) {
      return err(new DomainError("NOT_FOUND", "Data pengajuan publikasi tidak ditemukan.", 404));
    }

    if (actor.role === "ADMIN_LTMNU") {
      const districtCheck = assertMosqueInAdminScope(
        actor,
        {
          districtCode: record.mosqueDistrictCode,
        },
        "melihat detail pengajuan publikasi",
      );
      if (!districtCheck.ok) {
        return districtCheck;
      }
      if (record.submittedById !== actor.userId) {
        return err(
          new DomainError(
            "FORBIDDEN",
            "Anda hanya dapat melihat pengajuan publikasi yang Anda buat.",
            403,
          ),
        );
      }
    }

    return ok(mapPublicationToDTO(record));
  }
}
