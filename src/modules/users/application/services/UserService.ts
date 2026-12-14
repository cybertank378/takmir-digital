import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type {
  AdminCreateAccountInput,
  AdminCreateAccountUseCase,
} from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import type {
  AdminUpdateAccountInput,
  AdminUpdateAccountUseCase,
} from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import type { DeleteUserUseCase } from "@/modules/users/application/usecases/DeleteUserUseCase";
import type { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import type { DeleteUserRequestDTO } from "@/modules/users/domain/dto/UserRequestDTO";
import type { AuthenticatedActor } from "@/security/Permissions";

export class UserService {
  constructor(
    private readonly getDashboardUseCase: GetAccountDashboardUseCase,
    private readonly createAccountUseCase: AdminCreateAccountUseCase,
    private readonly updateAccountUseCase: AdminUpdateAccountUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) { }

  getDashboard(
    actor: AuthenticatedActor | null,
    filter: Parameters<GetAccountDashboardUseCase["execute"]>[1] = {},
  ) {
    return this.getDashboardUseCase.execute(actor, filter);
  }

  createAccount(
    actor: AuthenticatedActor | null,
    input: AdminCreateAccountInput,
    meta: RequestMetadata,
  ) {
    return this.createAccountUseCase.execute(actor, input, meta);
  }

  updateAccount(
    actor: AuthenticatedActor | null,
    input: AdminUpdateAccountInput,
    meta: RequestMetadata,
  ) {
    return this.updateAccountUseCase.execute(actor, input, meta);
  }

  deleteAccount(
    actor: AuthenticatedActor | null,
    input: DeleteUserRequestDTO,
    meta: RequestMetadata,
  ) {
    return this.deleteUserUseCase.execute(actor, input, meta);
  }
}