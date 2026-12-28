import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { buildPapanisasiQuery } from "@/modules/papanisasi/domain/builders/PapanisasiQueryBuilder";
import type { PaginatePapanisasisRequestDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PaginatedPapanisasisResponseDTO } from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import type { PapanisasiRepositoryPort } from "@/modules/papanisasi/domain/interfaces/PapanisasiInterfaces";
import { mapPapanisasiToDTO } from "@/modules/papanisasi/domain/mappers/PapanisasiMapper";
import { assertCanReadPapanisasi } from "@/modules/papanisasi/domain/policies/PapanisasiAuthorizationPolicy";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import { resolveAdminDistrictScope } from "@/security/Permissions";

export class PaginatePapanisasisUseCase {
  constructor(private readonly repository: PapanisasiRepositoryPort) {}

  async execute(
    actor: PapanisasiActor,
    dto: PaginatePapanisasisRequestDTO,
  ): Promise<Result<PaginatedPapanisasisResponseDTO, DomainError>> {
    const authResult = assertCanReadPapanisasi(actor);
    if (!authResult.ok) return authResult;

    const baseQuery = buildPapanisasiQuery(dto);
    let query = baseQuery;
    if (actor.role === "ADMIN_LTMNU") {
      const scopeCheck = resolveAdminDistrictScope(
        {
          userId: actor.userId,
          role: actor.role,
          mosqueId: actor.mosqueId ?? null,
          districtCode: actor.districtCode,
          sessionVersion: 1,
          name: actor.name ?? "",
          email: "",
        },
        "melihat daftar pengajuan papanisasi",
      );
      if (!scopeCheck.ok) return scopeCheck;
      query = { ...baseQuery, districtCode: scopeCheck.value };
    }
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
