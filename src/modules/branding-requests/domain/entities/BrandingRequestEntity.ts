import { BaseEntity } from "@/core/base/BaseEntity";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestStatus,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";

export interface BrandingRequestProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly mosqueLtmnuCode?: string;
  readonly mosqueDistrictCode?: string | null;
  readonly requestedById: string;
  readonly type: DomainBrandingRequestType;
  readonly status: DomainBrandingRequestStatus;
  readonly notes: string | null;
  readonly adminNotes: string | null;
  readonly processedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export class BrandingRequestEntity extends BaseEntity<BrandingRequestProps> {
  private constructor(id: string, props: BrandingRequestProps) {
    super(id, props);
  }

  static reconstitute(id: string, props: BrandingRequestProps): BrandingRequestEntity {
    return new BrandingRequestEntity(id, props);
  }

  get mosqueId(): string {
    return this.props.mosqueId;
  }

  get mosqueDistrictCode(): string | null {
    return this.props.mosqueDistrictCode ?? null;
  }

  get type(): DomainBrandingRequestType {
    return this.props.type;
  }

  get status(): DomainBrandingRequestStatus {
    return this.props.status;
  }

  isActiveRequest(): boolean {
    return this.props.status === "DIAJUKAN" || this.props.status === "DIPROSES";
  }

  process(
    nextStatus: "DIPROSES" | "SELESAI" | "DITOLAK",
    adminNotes: string | null,
    now: Date,
  ): Result<BrandingRequestEntity, ValidationError> {
    if (this.props.status === "SELESAI" || this.props.status === "DITOLAK") {
      return err(
        new ValidationError(`Pengajuan berstatus ${this.props.status} sudah selesai diproses.`),
      );
    }

    return ok(
      new BrandingRequestEntity(this.id, {
        ...this.props,
        status: nextStatus,
        adminNotes: adminNotes?.trim() || null,
        processedAt: now,
        updatedAt: now,
      }),
    );
  }

  toDTO(): BrandingRequestDTO {
    return {
      id: this.id,
      ...this.props,
    };
  }
}
