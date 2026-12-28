import type { PasswordHasherPort } from "@/core/application/ports/PasswordHasherPort";
import { err, ok, type Result } from "@/core/base/Result";
import { type DomainError, NotFoundError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";
import { UserRole } from "@/libs/enums";
import type { UserRepositoryPort } from "@/modules/users/domain/interfaces/UserRepositoryPort";
import type {
  DomainAccountStatus,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { PhoneNumber } from "@/modules/users/domain/value-objects/PhoneNumber";
import { PlainPassword } from "@/modules/users/domain/value-objects/PlainPassword";
import type { AuditLoggerPort } from "@/security/auditLogger";
import { type AuthenticatedActor, assertRole } from "@/security/Permissions";

export interface AdminUpdateAccountInput {
  readonly userId: string;
  readonly name: string;
  readonly phone?: string | null;
  readonly password?: string;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly mosqueId?: string | null;
  readonly districtCode?: string | null;
}

export interface AdminUpdateAccountContext {
  readonly ipAddress: string | null;
  readonly userAgent: string | null;
}

export class AdminUpdateAccountUseCase {
  constructor(
    private readonly userRepo: UserRepositoryPort,
    private readonly passwordHasher: PasswordHasherPort,
    private readonly auditLogger: AuditLoggerPort,
  ) {}

  async execute(
    actor: AuthenticatedActor | null,
    input: AdminUpdateAccountInput,
    ctx: AdminUpdateAccountContext,
  ): Promise<Result<PublicUserDTO, DomainError>> {
    const authCheck = assertRole(actor, [UserRole.SUPER_ADMIN]);
    if (!authCheck.ok) {
      return err(authCheck.error);
    }

    const target = await this.userRepo.findById(input.userId);
    if (!target) {
      return err(new NotFoundError("Akun pengguna tidak ditemukan"));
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
    if (input.role === UserRole.PENGURUS_MASJID && mosqueId) {
      const mosqueFound = await this.userRepo.mosqueExists(mosqueId);
      if (!mosqueFound) {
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

      const districtFound = await this.userRepo.districtExists(districtCode);
      if (!districtFound) {
        return err(new NotFoundError("Kecamatan dengan kode tersebut tidak ditemukan"));
      }
    }

    const now = new Date();
    const updatedResult = target.adminUpdate(
      {
        name: input.name.trim(),
        phone: normalizedPhone,
        role: input.role,
        status: input.status,
        mosqueId,
        districtCode: input.role === UserRole.ADMIN_LTMNU ? districtCode : null,
      },
      now,
    );

    if (!updatedResult.ok) {
      return err(updatedResult.error);
    }

    let nextEntity = updatedResult.value;
    let passwordUpdated = false;
    if (input.password && input.password.length > 0) {
      const passwordVo = PlainPassword.create(input.password, "password");
      if (!passwordVo.ok) {
        return err(passwordVo.error);
      }
      const newHash = await this.passwordHasher.hash(passwordVo.value.value);
      nextEntity = nextEntity.resetPassword(newHash, now);
      passwordUpdated = true;
    }

    const saved = await this.userRepo.update(nextEntity);

    await this.auditLogger.log({
      action: "ADMIN_UPDATE_ACCOUNT",
      entityType: "User",
      entityId: saved.id,
      userId: authCheck.value.userId,
      mosqueId: saved.mosqueId,
      ipAddress: ctx.ipAddress,
      userAgent: ctx.userAgent,
      metadata: {
        previousRole: target.role,
        newRole: saved.role,
        previousStatus: target.status,
        newStatus: saved.status,
        districtCode: saved.districtCode,
        passwordUpdated,
        sessionVersion: saved.sessionVersion,
      },
    });

    return ok(saved.toPublicDTO());
  }
}
