import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type {
  AuthTokenRepositoryPort,
  OtpGeneratorPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { Email } from "@/modules/users/domain/value-objects/Email";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface ResetPasswordInput {
  readonly email: string;
  readonly otp: string;
  readonly newPassword: string;
  readonly confirmPassword: string;
}

export class ResetPasswordUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly tokenRepo: AuthTokenRepositoryPort,
    private readonly otpGenerator: OtpGeneratorPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly auditLogger?: AuditLoggerPort,
  ) {}

  async execute(
    input: ResetPasswordInput,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<{ readonly message: string }, DomainError>> {
    const emailVo = Email.create(input.email);
    if (!emailVo.ok) return err(emailVo.error);

    const passwordVo = PlainPassword.create(input.newPassword, "newPassword");
    if (!passwordVo.ok) return err(passwordVo.error);

    if (input.newPassword !== input.confirmPassword) {
      return err(
        new ValidationError("Konfirmasi password tidak cocok", {
          confirmPassword: ["Konfirmasi password harus sama dengan password baru"],
        }),
      );
    }

    const normalizedOtp = input.otp.trim();
    if (!normalizedOtp) {
      return err(
        new ValidationError("Kode OTP wajib diisi", {
          otp: ["Masukkan kode OTP 6 digit yang telah dikirimkan"],
        }),
      );
    }

    const user = await this.userRepo.findByEmail(emailVo.value.value);
    if (!user) {
      await this.auditLogger?.log({
        action: "AUTH_RESET_PASSWORD_FAILED",
        entityType: "User",
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { email: emailVo.value.value, reason: "USER_NOT_FOUND" },
      });
      return err(
        new ValidationError("Kode OTP tidak valid atau sudah kedaluwarsa", {
          otp: ["Periksa kembali email dan kode OTP Anda"],
        }),
      );
    }

    const token = await this.tokenRepo.findLatestActiveByUserAndType(user.id, "PASSWORD_RESET");
    if (!token) {
      await this.auditLogger?.log({
        action: "AUTH_RESET_PASSWORD_FAILED",
        entityType: "AuthToken",
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "TOKEN_NOT_FOUND" },
      });
      return err(
        new ValidationError("Kode OTP tidak valid atau sudah kedaluwarsa", {
          otp: ["Silakan ajukan ulang reset password"],
        }),
      );
    }

    if (token.isLocked(now)) {
      await this.auditLogger?.log({
        action: "AUTH_RESET_PASSWORD_FAILED",
        entityType: "AuthToken",
        entityId: token.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "TOKEN_LOCKED", attempts: token.attempts },
      });
      return err(
        new ValidationError(
          "Terlalu banyak percobaan gagal. Reset password dikunci selama 15 menit.",
          { otp: ["Coba kembali setelah 15 menit"] },
        ),
      );
    }

    if (token.isExpired(now)) {
      await this.auditLogger?.log({
        action: "AUTH_RESET_PASSWORD_FAILED",
        entityType: "AuthToken",
        entityId: token.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "TOKEN_EXPIRED" },
      });
      return err(
        new ValidationError("Kode OTP sudah kedaluwarsa", {
          otp: ["Kode OTP hanya berlaku selama 15 menit"],
        }),
      );
    }

    const isMatch = this.otpGenerator.verifyOtpHash(normalizedOtp, token.tokenHash);

    if (!isMatch) {
      const updatedToken = token.recordFailedAttempt(now);
      await this.tokenRepo.update(updatedToken);
      await this.auditLogger?.log({
        action: "AUTH_RESET_PASSWORD_FAILED",
        entityType: "AuthToken",
        entityId: token.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "INVALID_OTP", attempts: updatedToken.attempts },
      });
      return err(
        new ValidationError("Kode OTP tidak sesuai", {
          otp: ["Periksa kembali kode OTP 6 digit Anda"],
        }),
      );
    }

    const newHash = await this.passwordHasher.hash(passwordVo.value.value);
    const updatedUser = user.resetPassword(newHash, now);

    await this.userRepo.update(updatedUser);
    await this.tokenRepo.update(token.consume(now));

    await this.auditLogger?.log({
      action: "AUTH_RESET_PASSWORD_SUCCESS",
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
      message:
        "Password berhasil diperbarui. Seluruh sesi lama telah dihentikan, silakan login kembali.",
    });
  }
}
