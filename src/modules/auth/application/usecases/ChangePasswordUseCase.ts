import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertAuthenticated } from "@/security/Permissions";

export interface ChangePasswordInput {
  readonly currentPassword: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export class ChangePasswordUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly sessionManager: SessionManagerPort,
    private readonly auditLogger?: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: ChangePasswordInput,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<{ readonly message: string }, DomainError>> {
    const authCheck = assertAuthenticated(actor);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const passwordVo = PlainPassword.create(input.newPassword, "newPassword");
    if (!passwordVo.ok) {
      return err(passwordVo.error);
    }

    if (input.newPassword !== input.confirmPassword) {
      return err(
        new ValidationError("Konfirmasi password tidak cocok", {
          confirmPassword: ["Konfirmasi password harus sama dengan password baru"],
        }),
      );
    }

    if (input.currentPassword === input.newPassword) {
      await this.auditLogger?.log({
        action: "AUTH_CHANGE_PASSWORD_FAILED",
        entityType: "User",
        entityId: authCheck.value.userId,
        userId: authCheck.value.userId,
        mosqueId: authCheck.value.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "SAME_AS_CURRENT" },
      });
      return err(
        new ValidationError("Password baru harus berbeda dari password saat ini", {
          newPassword: ["Gunakan password baru yang berbeda dari password lama"],
        }),
      );
    }

    const user = await this.userRepo.findById(authCheck.value.userId);
    if (!user) {
      return err(new NotFoundError("Akun pengguna tidak ditemukan."));
    }

    const currentValid = await this.passwordHasher.verify(user.passwordHash, input.currentPassword);
    if (!currentValid) {
      await this.auditLogger?.log({
        action: "AUTH_CHANGE_PASSWORD_FAILED",
        entityType: "User",
        entityId: user.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "INVALID_CURRENT_PASSWORD" },
      });
      return err(
        new ValidationError("Password saat ini tidak sesuai", {
          currentPassword: ["Periksa kembali password Anda saat ini"],
        }),
      );
    }

    const newHash = await this.passwordHasher.hash(passwordVo.value.value);
    const updatedUser = user.resetPassword(newHash, now);
    await this.userRepo.update(updatedUser);

    // Refresh the caller's session cookie with the new sessionVersion so they stay signed in
    const newToken = await this.sessionManager.signSession({
      userId: updatedUser.id,
      role: updatedUser.role,
      mosqueId: updatedUser.mosqueId,
      districtCode: updatedUser.districtCode,
      sessionVersion: updatedUser.sessionVersion,
    });
    await this.sessionManager.setSessionCookie(newToken);

    await this.auditLogger?.log({
      action: "AUTH_CHANGE_PASSWORD_SUCCESS",
      entityType: "User",
      entityId: updatedUser.id,
      userId: updatedUser.id,
      mosqueId: updatedUser.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: {
        role: updatedUser.role,
        sessionVersion: updatedUser.sessionVersion,
      },
    });

    return ok({
      message: "Password berhasil diubah. Gunakan password baru Anda saat login berikutnya.",
    });
  }
}
