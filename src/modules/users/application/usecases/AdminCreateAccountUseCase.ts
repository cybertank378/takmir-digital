import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import { ConflictError, type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { UserRole } from "@/libs/enums";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type {
  DomainAccountStatus,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { Email } from "@/modules/users/domain/value-objects/Email";
import { PhoneNumber } from "@/modules/users/domain/value-objects/PhoneNumber";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import { Username } from "@/modules/users/domain/value-objects/Username";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export interface AdminCreateAccountInput {
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone?: string | null;
  readonly password: string;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly mosqueId?: string | null;
  readonly districtCode?: string | null;
}

export interface AdminCreateAccountContext {
  readonly ipAddress: string | null;
  readonly userAgent: string | null;
}

export class AdminCreateAccountUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: AdminCreateAccountInput,
    ctx: AdminCreateAccountContext,
  ): Promise<Result<PublicUserDTO, DomainError>> {
    const authCheck = assertRole(actor, [UserRole.SUPER_ADMIN]);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const emailVo = Email.create(input.email);
    if (!emailVo.ok) {
      return err(emailVo.error);
    }

    const usernameVo = Username.create(input.username);
    if (!usernameVo.ok) {
      return err(usernameVo.error);
    }

    const passwordVo = PlainPassword.create(input.password);
    if (!passwordVo.ok) {
      return err(passwordVo.error);
    }

    let normalizedPhone: string | null = null;
    if (input.phone && input.phone.trim().length > 0) {
      const phoneVo = PhoneNumber.create(input.phone);
      if (!phoneVo.ok) {
        return err(phoneVo.error);
      }
      normalizedPhone = phoneVo.value.value;
    }

    const mosqueId = input.mosqueId?.trim() || null;
    if (input.role === UserRole.PENGURUS_MASJID) {
      if (!mosqueId) {
        return err(
          new ValidationError("Pengurus masjid wajib terhubung ke masjid", {
            mosqueId: ["ID Masjid wajib diisi untuk peran PENGURUS_MASJID"],
          }),
        );
      }

      const exists = await this.userRepo.mosqueExists(mosqueId);
      if (!exists) {
        return err(new NotFoundError("Masjid dengan ID tersebut tidak ditemukan"));
      }
    }

    const districtCode = input.districtCode?.trim() || null;
    if (input.role === UserRole.ADMIN_LTMNU) {
      if (!districtCode) {
        return err(
          new ValidationError("Admin LTMNU wajib memiliki kecamatan tanggung jawab", {
            districtCode: ["Kecamatan tanggung jawab wajib dipilih untuk peran ADMIN_LTMNU"],
          }),
        );
      }

      const exists = await this.userRepo.districtExists(districtCode);
      if (!exists) {
        return err(new NotFoundError("Kecamatan dengan kode tersebut tidak ditemukan"));
      }
    }

    const existingEmail = await this.userRepo.findByEmail(emailVo.value.value);
    if (existingEmail) {
      return err(new ConflictError("Email sudah terdaftar pada akun lain"));
    }

    const existingUsername = await this.userRepo.findByUsername(usernameVo.value.value);
    if (existingUsername) {
      return err(new ConflictError("Username sudah digunakan"));
    }

    const passwordHash = await this.passwordHasher.hash(passwordVo.value.value);
    const created = await this.userRepo.create({
      name: input.name.trim(),
      email: emailVo.value.value,
      username: usernameVo.value.value,
      phone: normalizedPhone,
      passwordHash,
      role: input.role,
      status: input.status,
      mosqueId: input.role === UserRole.PENGURUS_MASJID ? mosqueId : null,
      districtCode: input.role === UserRole.ADMIN_LTMNU ? districtCode : null,
      emailVerifiedAt: input.status === "AKTIF" ? new Date() : null,
    });

    await this.auditLogger.log({
      action: "ADMIN_CREATE_ACCOUNT",
      entityType: "User",
      entityId: created.id,
      userId: authCheck.value.userId,
      mosqueId: created.mosqueId,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      metadata: {
        targetRole: created.role,
        targetStatus: created.status,
        districtCode: created.districtCode,
      },
    });

    return ok(created.toPublicDTO());
  }
}
