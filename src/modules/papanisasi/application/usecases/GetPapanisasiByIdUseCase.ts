import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { PapanisasiResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { mapPapanisasiToDTO } from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import { assertCanReadPapanisasi } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import { assertMosqueInAdminScope } from "@/security/Permissions";

export class GetPapanisasiByIdUseCase {
  constructor(private readonly repository: PapanisasiRepositoryPort) {}

  async execute(
    actor: PapanisasiActor,
    id: string,
  ): Promise<Result<PapanisasiResponseDTO, DomainError>> {
    const authResult = assertCanReadPapanisasi(actor);
    if (!authResult.ok) return authResult;

    const record = await this.repository.findById(id);
    if (!record) {
      return err(new DomainError("NOT_FOUND", "Data pengajuan papanisasi tidak ditemukan.", 404));
    }

    const districtCheck = assertMosqueInAdminScope(
      actor,
      {
        districtCode: record.mosqueDistrictCode,
      },
      "melihat detail pengajuan papanisasi",
    );
    if (!districtCheck.ok) return districtCheck;

    return ok(mapPapanisasiToDTO(record));
  }
}
