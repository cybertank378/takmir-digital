import { BaseEntity } from "@/core/base/BaseEntity";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type {
  TakmirDTO,
  TakmirPositionDTO,
  UpsertTakmirInput,
} from "@/modules/takmirs/domain/types/TakmirTypes";

export interface TakmirProps {
  readonly mosqueId: string;
  readonly fullName: string;
  readonly gender: string | null;
  readonly birthPlace: string | null;
  readonly birthDate: Date | null;
  readonly lastEducation: string | null;
  readonly pesantrenEducation: boolean;
  readonly pesantrenName: string | null;
  readonly phone: string;
  readonly address: string | null;
  readonly deletedAt: Date | null;
  readonly position: TakmirPositionDTO | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class TakmirEntity extends BaseEntity<TakmirProps> {
  private constructor(id: string, props: TakmirProps) {
    super(id, props);
  }

  static validateInput(input: UpsertTakmirInput): Result<UpsertTakmirInput, ValidationError> {
    const fieldErrors: Record<string, string[]> = {};

    if (!input.fullName.trim()) {
      fieldErrors.fullName = ["Nama lengkap takmir wajib diisi"];
    }
    if (!input.phone.trim()) {
      fieldErrors.phone = ["Nomor kontak/WA wajib diisi"];
    }
    if (!input.primaryRole.trim()) {
      fieldErrors.primaryRole = ["Jabatan utama takmir wajib diisi"];
    }

    if (Object.keys(fieldErrors).length > 0) {
      return err(new ValidationError("Data takmir belum lengkap", fieldErrors));
    }

    return ok({
      ...input,
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      primaryRole: input.primaryRole.trim(),
      // Clear pesantrenName whenever pesantrenEducation is false ("Tidak pernah")
      pesantrenName: input.pesantrenEducation ? input.pesantrenName?.trim() || null : null,
    });
  }

  static reconstitute(id: string, props: TakmirProps): TakmirEntity {
    return new TakmirEntity(id, props);
  }

  get mosqueId(): string {
    return this.props.mosqueId;
  }

  get fullName(): string {
    return this.props.fullName;
  }

  get pesantrenName(): string | null {
    return this.props.pesantrenName;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  get isActive(): boolean {
    return this.props.position?.isActive ?? false;
  }

  toggleActiveStatus(now: Date): TakmirEntity {
    const nextPosition: TakmirPositionDTO | null = this.props.position
      ? {
          ...this.props.position,
          isActive: !this.props.position.isActive,
        }
      : null;

    return new TakmirEntity(this.id, {
      ...this.props,
      position: nextPosition,
      updatedAt: now,
    });
  }

  softDelete(now: Date): TakmirEntity {
    return new TakmirEntity(this.id, {
      ...this.props,
      deletedAt: now,
      updatedAt: now,
    });
  }

  toDTO(): TakmirDTO {
    return {
      id: this.id,
      mosqueId: this.props.mosqueId,
      fullName: this.props.fullName,
      gender: this.props.gender,
      birthPlace: this.props.birthPlace,
      birthDate: this.props.birthDate,
      lastEducation: this.props.lastEducation,
      pesantrenEducation: this.props.pesantrenEducation,
      pesantrenName: this.props.pesantrenName,
      phone: this.props.phone,
      address: this.props.address,
      position: this.props.position,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
