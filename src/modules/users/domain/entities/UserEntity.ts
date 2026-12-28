import { BaseEntity } from "@/core/base/BaseEntity";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import { UserRole } from "@/libs/enums";
import type {
  DomainAccountStatus,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";

export interface UserProps {
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly passwordHash: string;
  readonly role: DomainUserRole;
  readonly status: DomainAccountStatus;
  readonly sessionVersion: number;
  readonly mosqueId: string | null;
  readonly mosqueName: string | null;
  readonly districtCode?: string | null;
  readonly districtName?: string | null;
  readonly emailVerifiedAt: Date | null;
  readonly lastLoginAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class UserEntity extends BaseEntity<UserProps> {
  private constructor(id: string, props: UserProps) {
    super(id, props);
  }

  static create(id: string, props: UserProps): Result<UserEntity, ValidationError> {
    if (props.role === UserRole.PENGURUS_MASJID && !props.mosqueId) {
      return err(
        new ValidationError("Pengurus masjid wajib terhubung ke masjid", {
          mosqueId: ["Pilih atau kaitkan masjid untuk akun PENGURUS_MASJID"],
        }),
      );
    }

    if (props.role === UserRole.ADMIN_LTMNU && !props.districtCode?.trim()) {
      return err(
        new ValidationError("Admin LTMNU wajib memiliki kecamatan tanggung jawab", {
          districtCode: ["Pilih kecamatan tanggung jawab untuk peran ADMIN_LTMNU"],
        }),
      );
    }

    return ok(new UserEntity(id, props));
  }

  static reconstitute(id: string, props: UserProps): UserEntity {
    return new UserEntity(id, props);
  }

  get name(): string {
    return this.props.name;
  }

  get email(): string {
    return this.props.email;
  }

  get username(): string {
    return this.props.username;
  }

  get phone(): string | null {
    return this.props.phone;
  }

  get passwordHash(): string {
    return this.props.passwordHash;
  }

  get role(): DomainUserRole {
    return this.props.role;
  }

  get status(): DomainAccountStatus {
    return this.props.status;
  }

  get sessionVersion(): number {
    return this.props.sessionVersion;
  }

  get mosqueId(): string | null {
    return this.props.mosqueId;
  }

  get mosqueName(): string | null {
    return this.props.mosqueName;
  }

  get districtCode(): string | null {
    return this.props.districtCode ?? null;
  }

  get districtName(): string | null {
    return this.props.districtName ?? null;
  }

  get emailVerifiedAt(): Date | null {
    return this.props.emailVerifiedAt;
  }

  get lastLoginAt(): Date | null {
    return this.props.lastLoginAt;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get updatedAt(): Date {
    return this.props.updatedAt;
  }

  isActive(): boolean {
    return this.props.status === "AKTIF";
  }

  ensureCanBeDeletedBy(actorId: string): Result<void, ValidationError> {
    if (this.id === actorId) {
      return err(
        new ValidationError("Akun yang sedang aktif tidak dapat dihapus", {
          id: ["Tidak dapat menghapus akun sendiri"],
        }),
      );
    }

    return ok(undefined);
  }

  activateEmail(now: Date): UserEntity {
    return new UserEntity(this.id, {
      ...this.props,
      status: "AKTIF",
      emailVerifiedAt: this.props.emailVerifiedAt ?? now,
      updatedAt: now,
    });
  }

  resetPassword(newPasswordHash: string, now: Date): UserEntity {
    return new UserEntity(this.id, {
      ...this.props,
      passwordHash: newPasswordHash,
      sessionVersion: this.props.sessionVersion + 1,
      updatedAt: now,
    });
  }

  adminUpdate(
    patch: {
      readonly name: string;
      readonly phone: string | null;
      readonly role: DomainUserRole;
      readonly status: DomainAccountStatus;
      readonly mosqueId: string | null;
      readonly districtCode?: string | null;
    },
    now: Date,
  ): Result<UserEntity, ValidationError> {
    if (patch.role === UserRole.PENGURUS_MASJID && !patch.mosqueId) {
      return err(
        new ValidationError("Pengurus masjid wajib terhubung ke masjid", {
          mosqueId: ["ID Masjid wajib diisi untuk peran PENGURUS_MASJID"],
        }),
      );
    }

    const normalizedDistrictCode =
      patch.role === UserRole.ADMIN_LTMNU ? patch.districtCode?.trim() || null : null;

    if (patch.role === UserRole.ADMIN_LTMNU && !normalizedDistrictCode) {
      return err(
        new ValidationError("Admin LTMNU wajib memiliki kecamatan tanggung jawab", {
          districtCode: ["Kecamatan tanggung jawab wajib dipilih untuk peran ADMIN_LTMNU"],
        }),
      );
    }

    const shouldInvalidateSessions =
      patch.role !== this.props.role ||
      normalizedDistrictCode !== (this.props.districtCode ?? null) ||
      (patch.status !== this.props.status && patch.status !== "AKTIF");

    return ok(
      new UserEntity(this.id, {
        ...this.props,
        name: patch.name,
        phone: patch.phone,
        role: patch.role,
        status: patch.status,
        mosqueId: patch.role === UserRole.PENGURUS_MASJID ? patch.mosqueId : null,
        districtCode: normalizedDistrictCode,
        districtName:
          patch.role === UserRole.ADMIN_LTMNU ? (this.props.districtName ?? null) : null,
        sessionVersion: shouldInvalidateSessions
          ? this.props.sessionVersion + 1
          : this.props.sessionVersion,
        updatedAt: now,
      }),
    );
  }

  toPublicDTO(): PublicUserDTO {
    return {
      id: this.id,
      name: this.props.name,
      email: this.props.email,
      username: this.props.username,
      phone: this.props.phone,
      role: this.props.role,
      status: this.props.status,
      mosqueId: this.props.mosqueId,
      mosqueName: this.props.mosqueName,
      districtCode: this.props.districtCode ?? null,
      districtName: this.props.districtName ?? null,
      emailVerifiedAt: this.props.emailVerifiedAt,
      lastLoginAt: this.props.lastLoginAt,
      createdAt: this.props.createdAt,
    };
  }
}
