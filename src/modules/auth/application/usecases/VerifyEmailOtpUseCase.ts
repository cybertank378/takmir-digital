import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type {
  AuthTokenRepositoryPort,
  OtpGeneratorPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { Email } from "@/modules/users/domain/value-objects/Email";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface VerifyEmailOtpInput {
  readonly email: string;
  readonly otp: string;
}

export interface VerifyEmailOtpOutput {
  readonly verified: true;
  readonly message: string;
}

export class VerifyEmailOtpUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly tokenRepo: AuthTokenRepositoryPort,
    private readonly otpGenerator: OtpGeneratorPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    input: VerifyEmailOtpInput,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<VerifyEmailOtpOutput, DomainError>> {
    const emailVo = Email.create(input.email);
    if (!emailVo.ok) return err(emailVo.error);

    const user = await this.userRepo.findByEmail(emailVo.value.value);
    if (!user) {
      return err(new NotFoundError("Akun dengan email tersebut tidak ditemukan"));
    }

    if (user.status === "AKTIF") {
      return ok({
        verified: true,
        message: "Email sudah terverifikasi sebelumnya. Silakan login.",
      });
    }

    const token = await this.tokenRepo.findLatestActiveByUserAndType(user.id, "EMAIL_VERIFICATION");
    if (!token) {
      await this.auditLogger.log({
        action: "AUTH_VERIFY_EMAIL_FAILED",
        entityType: "AuthToken",
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "TOKEN_NOT_FOUND" },
      });
      return err(
        new ValidationError("Kode OTP tidak ditemukan atau sudah digunakan", {
          otp: ["Silakan minta kode verifikasi baru"],
        }),
      );
    }

    if (token.isLocked(now)) {
      await this.auditLogger.log({
        action: "AUTH_VERIFY_EMAIL_FAILED",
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
          "Terlalu banyak percobaan gagal. Akun dikunci sementara selama 15 menit.",
          {
            otp: ["Coba kembali setelah 15 menit"],
          },
        ),
      );
    }

    if (token.isExpired(now)) {
      await this.auditLogger.log({
        action: "AUTH_VERIFY_EMAIL_FAILED",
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
          otp: ["Kode OTP berlaku 15 menit dan sudah kedaluwarsa"],
        }),
      );
    }

    const isMatch = this.otpGenerator.verifyOtpHash(input.otp.trim(), token.tokenHash);

    if (!isMatch) {
      const updatedToken = token.recordFailedAttempt(now);
      await this.tokenRepo.update(updatedToken);

      await this.auditLogger.log({
        action: "AUTH_VERIFY_EMAIL_FAILED",
        entityType: "AuthToken",
        entityId: token.id,
        userId: user.id,
        mosqueId: user.mosqueId,
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
        metadata: { reason: "INVALID_OTP", attempts: updatedToken.attempts },
      });

      if (updatedToken.isLocked(now)) {
        return err(
          new ValidationError(
            "Terlalu banyak percobaan gagal (5x). Verifikasi dikunci selama 15 menit.",
            { otp: ["Verifikasi dikunci selama 15 menit"] },
          ),
        );
      }

      return err(
        new ValidationError("Kode OTP tidak sesuai", {
          otp: ["Periksa kembali kode OTP 6 digit Anda"],
        }),
      );
    }

    const activatedUser = user.activateEmail(now);
    await this.userRepo.update(activatedUser);
    await this.tokenRepo.update(token.consume(now));

    await this.auditLogger.log({
      action: "AUTH_VERIFY_EMAIL_SUCCESS",
      entityType: "User",
      entityId: user.id,
      userId: user.id,
      mosqueId: user.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return ok({
      verified: true,
      message: "Email berhasil diverifikasi. Akun Anda kini aktif untuk login.",
    });
  }
}
