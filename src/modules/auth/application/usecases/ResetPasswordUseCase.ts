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
  ) {}

  async execute(
    input: ResetPasswordInput,
    _meta: RequestMetadata,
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
      return err(
        new ValidationError("Kode OTP tidak valid atau sudah kedaluwarsa", {
          otp: ["Periksa kembali email dan kode OTP Anda"],
        }),
      );
    }

    const token = await this.tokenRepo.findLatestActiveByUserAndType(user.id, "PASSWORD_RESET");
    if (!token) {
      return err(
        new ValidationError("Kode OTP tidak valid atau sudah kedaluwarsa", {
          otp: ["Silakan ajukan ulang reset password"],
        }),
      );
    }

    if (token.isLocked(now)) {
      return err(
        new ValidationError(
          "Terlalu banyak percobaan gagal. Reset password dikunci selama 15 menit.",
          { otp: ["Coba kembali setelah 15 menit"] },
        ),
      );
    }

    if (token.isExpired(now)) {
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

    return ok({
      message:
        "Password berhasil diperbarui. Seluruh sesi lama telah dihentikan, silakan login kembali.",
    });
  }
}
