import { BaseEntity } from "@/core/base/BaseEntity";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type {
  FacilityDTO,
  UpsertFacilityInput,
} from "@/modules/facilities/domain/types/FacilityTypes";

export interface MosqueFacilityProps {
  readonly mosqueId: string;
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: number;
  readonly condition: string | null;
  readonly notes: string | null;
  readonly deletedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class MosqueFacilityEntity extends BaseEntity<MosqueFacilityProps> {
  private constructor(id: string, props: MosqueFacilityProps) {
    super(id, props);
  }

  static validateInput(input: UpsertFacilityInput): Result<UpsertFacilityInput, ValidationError> {
    const fieldErrors: Record<string, string[]> = {};

    if (!input.category.trim()) {
      fieldErrors.category = ["Kategori fasilitas wajib dipilih"];
    }
    if (!input.name.trim()) {
      fieldErrors.name = ["Nama fasilitas wajib diisi"];
    }
    if (!input.unit.trim()) {
      fieldErrors.unit = ["Satuan fasilitas wajib dipilih"];
    }
    if (!Number.isInteger(input.qty) || input.qty < 0) {
      fieldErrors.qty = ["Jumlah fasilitas harus bilangan bulat minimal 0"];
    }

    if (Object.keys(fieldErrors).length > 0) {
      return err(new ValidationError("Data fasilitas tidak valid", fieldErrors));
    }

    return ok({
      ...input,
      category: input.category.trim(),
      name: input.name.trim(),
      unit: input.unit.trim(),
      condition: input.condition?.trim() || null,
      notes: input.notes?.trim() || null,
    });
  }

  static reconstitute(id: string, props: MosqueFacilityProps): MosqueFacilityEntity {
    return new MosqueFacilityEntity(id, props);
  }

  get mosqueId(): string {
    return this.props.mosqueId;
  }

  get name(): string {
    return this.props.name;
  }

  get qty(): number {
    return this.props.qty;
  }

  get deletedAt(): Date | null {
    return this.props.deletedAt;
  }

  toDTO(): FacilityDTO {
    return {
      id: this.id,
      mosqueId: this.props.mosqueId,
      category: this.props.category,
      name: this.props.name,
      unit: this.props.unit,
      qty: this.props.qty,
      condition: this.props.condition,
      notes: this.props.notes,
      createdAt: this.props.createdAt,
      updatedAt: this.props.updatedAt,
    };
  }
}
