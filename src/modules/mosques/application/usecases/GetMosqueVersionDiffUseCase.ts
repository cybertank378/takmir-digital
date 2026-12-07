import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type {
  MosqueVerificationRepositoryPort,
  MosqueVersionHistoryEntryDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { computeVersionDiff } from "@/modules/mosques/domain/policies/MosqueVersionDiffCalculator";
import {
  type AuthenticatedActor,
  assertAuthenticated,
  assertMosqueOwnership,
} from "@/security/Permissions";

export class GetMosqueVersionDiffUseCase {
  constructor(private readonly repo: MosqueVerificationRepositoryPort) {}

  async execute(
    actor: AuthenticatedActor | null,
    mosqueId: string,
  ): Promise<Result<readonly MosqueVersionHistoryEntryDTO[], DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) return err(authCheck.error);

    const ownershipCheck = assertMosqueOwnership(authCheck.value, mosqueId);
    if (!ownershipCheck.ok) return err(ownershipCheck.error);

    const histories = await this.repo.listVersionHistories(mosqueId);
    return ok(
      histories.map((entry) => ({
        id: entry.id,
        version: entry.version,
        changedByName: entry.changedByName,
        reason: entry.reason,
        createdAt: entry.createdAt,
        diffs: computeVersionDiff(entry.oldData, entry.newData),
      })),
    );
  }
}
