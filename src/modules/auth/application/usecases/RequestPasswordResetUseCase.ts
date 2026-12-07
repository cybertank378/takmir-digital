import { err, ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { RequestMetadata } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { OTP_EXPIRY_MINUTES } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  AuthTokenRepositoryPort,
  EmailSenderPort,
  OtpGeneratorPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { Email } from "@/modules/users/domain/value-objects/Email";
import type { AuditLoggerPort } from "@/security/auditLogger";

const GENERIC_RESET_MESSAGE =
  "Jika email terdaftar, kode OTP reset password telah dikirim dan berlaku selama 15 menit.";

export class RequestPasswordResetUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly tokenRepo: AuthTokenRepositoryPort,
    private readonly otpGenerator: OtpGeneratorPort,
    private readonly emailSender: EmailSenderPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    rawEmail: string,
    meta: RequestMetadata,
    now = new Date(),
  ): Promise<Result<{ readonly message: string }, DomainError>> {
    const emailVo = Email.create(rawEmail);
    if (!emailVo.ok) {
      return err(emailVo.error);
    }

    const user = await this.userRepo.findByEmail(emailVo.value.value);
    if (!user?.isActive()) {
      // Anti-enumeration: always return the same generic message
      return ok({ message: GENERIC_RESET_MESSAGE });
    }

    await this.tokenRepo.invalidateExisting(user.id, "PASSWORD_RESET");

    const otpCode = this.otpGenerator.generateSixDigitOtp();
    const tokenHash = this.otpGenerator.hashOtp(otpCode);
    const expiresAt = new Date(now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000);

    await this.tokenRepo.create({
      userId: user.id,
      type: "PASSWORD_RESET",
      tokenHash,
      expiresAt,
    });

    await this.emailSender.send({
      to: user.email,
      subject: "Reset Password Akun TakmirDigital LTMNU Kota Tangerang",
      text: `Kode OTP reset password Anda adalah ${otpCode}. Berlaku selama ${OTP_EXPIRY_MINUTES} menit.`,
      html: `<p>Kode OTP reset password TakmirDigital Anda adalah <strong>${otpCode}</strong>. Kode berlaku selama ${OTP_EXPIRY_MINUTES} menit.</p>`,
    });

    await this.auditLogger.log({
      action: "AUTH_PASSWORD_RESET_REQUESTED",
      entityType: "User",
      entityId: user.id,
      userId: user.id,
      mosqueId: user.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return ok({ message: GENERIC_RESET_MESSAGE });
  }
}
