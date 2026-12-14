import type { PaginatePapanisasisRequestDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { NormalizedPapanisasiQuery } from "@/modules/papanisasi/domain/types/PapanisasiFilter";

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

export class PapanisasiQueryBuilder {
  static build(dto: PaginatePapanisasisRequestDTO): NormalizedPapanisasiQuery {
    const rawPage = Number.isFinite(dto.page) ? Math.floor(dto.page ?? DEFAULT_PAGE) : DEFAULT_PAGE;
    const rawLimit = Number.isFinite(dto.limit)
      ? Math.floor(dto.limit ?? DEFAULT_LIMIT)
      : DEFAULT_LIMIT;

    return {
      page: Math.max(1, rawPage),
      limit: Math.min(MAX_LIMIT, Math.max(1, rawLimit)),
      search: dto.search?.trim() || undefined,
      status: dto.status || undefined,
      mosqueId: dto.mosqueId?.trim() || undefined,
    };
  }
}
