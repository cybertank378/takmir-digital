import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { DeleteUserRequestDTO } from "@/modules/users/domain/dto/UserRequestDTO";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { authorizeUserManagement } from "@/modules/users/domain/policies/UserAuthorizationPolicy";
import type { AuditLoggerPort } from "@/security/auditLogger";
import type { AuthenticatedActor } from "@/security/Permissions";

export interface DeleteUserRequestMeta {
    readonly ipAddress: string | null;
    readonly userAgent: string | null;
}

export class DeleteUserUseCase {
    constructor(
        private readonly userRepository: UserRepositoryPort,
        private readonly auditLogger?: AuditLoggerPort,
    ) { }

    async execute(
        actor: AuthenticatedActor | null,
        input: DeleteUserRequestDTO,
        meta?: DeleteUserRequestMeta,
    ): Promise<Result<void, DomainError>> {
        const authResult = authorizeUserManagement(actor);
        if (!authResult.ok) {
            return authResult;
        }

        const currentActor = authResult.value;
        const targetId = input.userId.trim();
        if (!targetId) {
            return err(new DomainError("ID pengguna wajib diisi", "VALIDATION_ERROR", 400));
        }

        const existing = await this.userRepository.findById(targetId);
        if (!existing) {
            return err(new NotFoundError("Akun pengguna tidak ditemukan"));
        }

        if (existing.role === UserRole.SUPER_ADMIN) {
            return err(new ForbiddenError("Akun dengan peran Super Admin tidak dapat dihapus."));
        }

        const canDeleteResult = existing.ensureCanBeDeletedBy(currentActor.userId);
        if (!canDeleteResult.ok) {
            return canDeleteResult;
        }

        await this.userRepository.delete(targetId);

        if (this.auditLogger) {
            await this.auditLogger.log({
                action: "ADMIN_DELETE_ACCOUNT",
                entityType: "User",
                entityId: existing.id,
                userId: currentActor.userId,
                mosqueId: existing.mosqueId,
                ipAddress: meta?.ipAddress ?? null,
                userAgent: meta?.userAgent ?? null,
                metadata: {
                    deletedUsername: existing.username,
                    deletedRole: existing.role,
                },
            });
        }

        return ok(undefined);
    }
}