import type { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import type { GetMosqueVersionDiffUseCase } from "@/modules/mosques/application/usecases/GetMosqueVersionDiffUseCase";
import type { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import type { AdminMosqueListFilters } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { AuthenticatedActor } from "@/security/Permissions";

export class MosqueService {
  constructor(
    private readonly getProfileUseCase: GetMosqueProfileUseCase,
    private readonly listAdminUseCase: ListMosquesAdminUseCase,
    private readonly getVersionDiffUseCase: GetMosqueVersionDiffUseCase,
  ) {}

  getProfile(actor: AuthenticatedActor | null, targetMosqueId?: string | null) {
    return this.getProfileUseCase.execute(actor, targetMosqueId);
  }

  listForAdmin(actor: AuthenticatedActor | null, filters: AdminMosqueListFilters = {}) {
    return this.listAdminUseCase.execute(actor, filters);
  }

  getVersionDiff(actor: AuthenticatedActor | null, mosqueId: string) {
    return this.getVersionDiffUseCase.execute(actor, mosqueId);
  }
}
