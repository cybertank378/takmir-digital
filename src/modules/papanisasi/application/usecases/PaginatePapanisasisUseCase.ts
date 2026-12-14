import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { PapanisasiQueryBuilder } from "@/modules/papanisasi/domain/builders/PapanisasiQueryBuilder";
import type { PaginatePapanisasisRequestDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PaginatedPapanisasisResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { mapPapanisasiToDTO } from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import { assertCanReadPapanisasi } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";

export class PaginatePapanisasisUseCase {
  constructor(private readonly repository: PapanisasiRepositoryPort) {}

  async execute(
    actor: PapanisasiActor,
    dto: PaginatePapanisasisRequestDTO,
  ): Promise<Result<PaginatedPapanisasisResponseDTO, DomainError>> {
    const authResult = assertCanReadPapanisasi(actor);
    if (!authResult.ok) return authResult;

    const query = PapanisasiQueryBuilder.build(dto);
    const { items, total } = await this.repository.paginate(query);

    return ok({
      items: items.map(mapPapanisasiToDTO),
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    });
  }
}
