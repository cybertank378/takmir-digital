import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { AccountStatus, NotificationCategory, UserRole } from "@/libs/enums";
import { OTP_EXPIRY_MINUTES } from "@/modules/auth/domain/entities/AuthTokenEntity";
import type {
  EmailSenderPort,
  OtpGeneratorPort,
  RegionLookupPort,
  RegistrationTransactionPort,
} from "@/modules/auth/domain/interfaces/AuthPorts";
import type { DomainWorshipPlaceType } from "@/modules/auth/domain/types/AuthTypes";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import { Email } from "@/modules/users/domain/value-objects/Email";
import { PhoneNumber } from "@/modules/users/domain/value-objects/PhoneNumber";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import { Username } from "@/modules/users/domain/value-objects/Username";
import type { AuditLoggerPort } from "@/security/auditLogger";

export interface RegisterPengurusInput {
  readonly managerName: string;
  readonly email: string;
  readonly phone: string;
  readonly username: string;
  readonly password: string;
  readonly worshipPlaceType: DomainWorshipPlaceType;
  readonly mosqueName: string;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
}

export interface RegisterPengurusOutput {
  readonly userId: string;
  readonly mosqueId: string;
  readonly ltmnuCode: string;
  readonly email: string;
  readonly message: string;
}

export interface RequestMetadata {
  readonly ipAddress: string | null;
  readonly userAgent: string | null;
}

export class RegisterPengurusUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly regionLookup: RegionLookupPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly otpGenerator: OtpGeneratorPort,
    private readonly registrationTx: RegistrationTransactionPort,
    private readonly emailSender: EmailSenderPort,
    private readonly auditLogger: AuditLoggerPort,
    private readonly workflowNotifier?: WorkflowNotificationPort,
  ) { }

  async execute(
    input: RegisterPengurusInput,
    meta: RequestMetadata,
  ): Promise<Result<RegisterPengurusOutput, DomainError>> {
    const emailVo = Email.create(input.email);
    if (!emailVo.ok) return err(emailVo.error);

    const usernameVo = Username.create(input.username);
    if (!usernameVo.ok) return err(usernameVo.error);

    const passwordVo = PlainPassword.create(input.password);
    if (!passwordVo.ok) return err(passwordVo.error);

    const phoneVo = PhoneNumber.create(input.phone);
    if (!phoneVo.ok) return err(phoneVo.error);

    const validRegion = await this.regionLookup.existsDistrictAndSubDistrict(
      input.districtCode,
      input.subDistrictCode,
    );
    if (!validRegion) {
      return err(
        new ValidationError("Wilayah kecamatan/kelurahan tidak valid", {
          subDistrictCode: [
            "Kecamatan dan kelurahan Kota Tangerang yang dipilih tidak sesuai",
          ],
        }),
      );
    }

    const existingEmail = await this.userRepo.findByEmail(emailVo.value.value);
    if (existingEmail) {
      return err(new ConflictError("Email sudah terdaftar"));
    }

    const existingUsername = await this.userRepo.findByUsername(
      usernameVo.value.value,
    );
    if (existingUsername) {
      return err(new ConflictError("Username sudah digunakan"));
    }

    const passwordHash = await this.passwordHasher.hash(passwordVo.value.value);
    const otpCode = this.otpGenerator.generateSixDigitOtp();
    const tokenHash = this.otpGenerator.hashOtp(otpCode);
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    const trimmedMosqueName = input.mosqueName.trim();
    const trimmedManagerName = input.managerName.trim();

    const txResult = await this.registrationTx.execute({
      mosque: {
        name: trimmedMosqueName,
        type: input.worshipPlaceType,
        districtCode: input.districtCode,
        subDistrictCode: input.subDistrictCode,
        fullAddress: input.fullAddress.trim(),
      },
      user: {
        name: trimmedManagerName,
        email: emailVo.value.value,
        username: usernameVo.value.value,
        phone: phoneVo.value.value,
        passwordHash,
      },
      token: {
        tokenHash,
        expiresAt,
      },
    });

    await this.emailSender.send({
      to: emailVo.value.value,
      subject: "Kode Verifikasi Akun TakmirDigital LTMNU Kota Tangerang",
      text: `Kode OTP verifikasi akun Anda adalah ${otpCode}. Berlaku selama ${OTP_EXPIRY_MINUTES} menit.`,
      html: `<p>Assalamu'alaikum warahmatullahi wabarakatuh,</p><p>Kode OTP verifikasi akun TakmirDigital Anda adalah <strong>${otpCode}</strong>. Kode berlaku selama ${OTP_EXPIRY_MINUTES} menit.</p>`,
    });

    await this.auditLogger.log({
      action: "AUTH_REGISTER_PENGURUS",
      entityType: "User",
      entityId: txResult.user.id,
      userId: txResult.user.id,
      mosqueId: txResult.mosqueId,
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
      metadata: { ltmnuCode: txResult.ltmnuCode },
    });

    if (this.workflowNotifier) {
      await this.workflowNotifier.notifySubmission({
        actor: {
          userId: txResult.user.id,
          role: UserRole.PENGURUS_MASJID,
        },
        category: NotificationCategory.ACCOUNT,
        mosqueId: txResult.mosqueId,
        mosqueName: trimmedMosqueName,
        ltmnuCode: txResult.ltmnuCode,
        accountStatus: AccountStatus.MENUNGGU_VERIFIKASI_EMAIL,
        notes: `Pendaftaran pengurus baru (${trimmedManagerName}) untuk ${trimmedMosqueName}.`,
      });
    }

    return ok({
      userId: txResult.user.id,
      mosqueId: txResult.mosqueId,
      ltmnuCode: txResult.ltmnuCode,
      email: txResult.user.email,
      message:
        "Pendaftaran berhasil. Silakan periksa email Anda untuk kode OTP 6 digit.",
    });
  }
}