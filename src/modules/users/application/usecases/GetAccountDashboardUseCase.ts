import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type {
  AccountDashboardStats,
  PublicUserDTO,
  UserFilters,
} from "@/modules/users/domain/types/UserTypes";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export interface AccountDashboardOutput {
  readonly stats: AccountDashboardStats;
  readonly users: readonly PublicUserDTO[];
}

export class GetAccountDashboardUseCase {
  constructor(private readonly userRepo: UserRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    filters: UserFilters,
  ): Promise<Result<AccountDashboardOutput, DomainError>> {
    const authCheck = assertRole(actor, [UserRole.SUPER_ADMIN]);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const [stats, users] = await Promise.all([
      this.userRepo.getDashboardStats(),
      this.userRepo.findMany(filters),
    ]);

    return ok({ stats, users });
  }
}
