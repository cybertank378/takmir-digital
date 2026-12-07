import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { ListTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/ListTakmirNuAmanahUseCase";
import type { ListTakmirsUseCase } from "@/modules/takmirs/application/usecases/ListTakmirsUseCase";
import type { SoftDeleteTakmirUseCase } from "@/modules/takmirs/application/usecases/SoftDeleteTakmirUseCase";
import type { ToggleTakmirStatusUseCase } from "@/modules/takmirs/application/usecases/ToggleTakmirStatusUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class TakmirService {
  constructor(
    private readonly listTakmirsUseCase: ListTakmirsUseCase,
    private readonly listNuAmanahUseCase: ListTakmirNuAmanahUseCase,
    private readonly toggleStatusUseCase: ToggleTakmirStatusUseCase,
    private readonly softDeleteUseCase: SoftDeleteTakmirUseCase,
  ) {}

  listTakmirs(actor: AuthenticatedActor | null, targetMosqueId?: string | null) {
    return this.listTakmirsUseCase.execute(actor, targetMosqueId);
  }

  listNuAmanah(actor: AuthenticatedActor | null, targetMosqueId?: string | null) {
    return this.listNuAmanahUseCase.execute(actor, targetMosqueId);
  }

  toggleStatus(actor: AuthenticatedActor | null, takmirId: string, meta: RequestMetadata) {
    return this.toggleStatusUseCase.execute(actor, takmirId, meta);
  }

  softDelete(actor: AuthenticatedActor | null, takmirId: string, meta: RequestMetadata) {
    return this.softDeleteUseCase.execute(actor, takmirId, meta);
  }
}
