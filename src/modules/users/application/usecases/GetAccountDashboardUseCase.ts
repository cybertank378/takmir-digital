import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type {
  AccountDashboardStats,
  PublicUserDTO,
  UserFilters,
  UsersPaginationMeta,
} from "@/modules/users/domain/types/UserTypes";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export interface AccountDashboardOutput {
  readonly stats: AccountDashboardStats;
  readonly users: readonly PublicUserDTO[];
  readonly pagination: UsersPaginationMeta;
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

    const page = Math.max(1, Math.floor(filters.page ?? 1));
    const limit = Math.min(100, Math.max(1, Math.floor(filters.limit ?? 10)));

    const [stats, users, countedTotal] = await Promise.all([
      this.userRepo.getDashboardStats(),
      this.userRepo.findMany(filters),
      this.userRepo.countMany ? this.userRepo.countMany(filters) : Promise.resolve(-1),
    ]);

    const total = countedTotal >= 0 ? countedTotal : users.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    return ok({
      stats,
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    });
  }
}
