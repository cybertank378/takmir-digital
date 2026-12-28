import { BaseEntity } from "@/core/base/BaseEntity";
import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type {
  DomainDataCompletionStatus,
  DomainPublicationStatus,
  DomainVerificationStatus,
  DomainWorshipPlaceType,
  MosqueDocumentDTO,
  MosqueProfileDTO,
  MosqueSocialMediaDTO,
  SaveStep1Input,
  SaveStep2Input,
  SaveStep3Input,
  SaveStep5Input,
} from "@/modules/mosques/domain/types/MosqueTypes";

export interface MosqueProps {
  readonly ltmnuCode: string | null;
  readonly name: string;
  readonly popularName: string | null;
  readonly type: DomainWorshipPlaceType;
  readonly foundedYear: number | null;
  readonly simasRegistered: boolean;
  readonly simasNumber: string | null;
  readonly shortDescription: string | null;
  readonly districtCode: string;
  readonly districtName: string;
  readonly subDistrictCode: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly postalCode: string | null;
  readonly googleMapsUrl: string | null;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly phone: string | null;
  readonly email: string | null;
  readonly founders: string | null;
  readonly history: string | null;
  readonly landStatus: string | null;
  readonly landAreaSqm: number | null;
  readonly buildingStatus: string | null;
  readonly aiwCertificateNumber: string | null;
  readonly keNuanIdentity: string | null;
  readonly fiqhMadzhab: string | null;
  readonly aqidahGuideline: string | null;
  readonly tasawufReference: string | null;
  readonly strukturNu: readonly string[];
  readonly amaliahAswaja: readonly string[];
  readonly tradisiKegiatan: readonly string[];
  readonly typology: string | null;
  readonly capacity: number | null;
  readonly karakteristikLingkungan: readonly string[];
  readonly fungsiUtama: readonly string[];
  readonly documents: readonly MosqueDocumentDTO[];
  readonly socialMedia: readonly MosqueSocialMediaDTO[];
  readonly completionPercentage: number;
  readonly dataCompletionStatus: DomainDataCompletionStatus;
  readonly verificationStatus: DomainVerificationStatus;
  readonly publicationStatus: DomainPublicationStatus;
  readonly version: number;
  readonly submittedAt: Date | null;
  readonly verifiedAt: Date | null;
}

const SUBMITTABLE_STATUSES: readonly DomainVerificationStatus[] = [
  "BELUM_MENGISI",
  "DRAFT",
  "PERLU_REVISI",
  "DITOLAK",
];

function computeCompletion(props: MosqueProps): {
  readonly completionPercentage: number;
  readonly dataCompletionStatus: DomainDataCompletionStatus;
} {
  const checks = [
    Boolean(props.name.trim()),
    Boolean(props.foundedYear),
    Boolean(props.fullAddress.trim()),
    Boolean(props.googleMapsUrl?.trim()),
    Boolean(props.phone?.trim()),
    Boolean(props.landStatus?.trim()),
    Boolean(props.keNuanIdentity?.trim()),
    props.amaliahAswaja.length > 0,
    Boolean(props.typology?.trim()),
    Boolean(props.capacity && props.capacity > 0),
    props.karakteristikLingkungan.length > 0,
    props.documents.some((d) => d.category === "FOTO_UTAMA"),
    props.documents.some((d) => d.category === "LOGO_MASJID"),
  ];

  const filled = checks.filter(Boolean).length;
  const percentage = Math.round((filled / checks.length) * 100);

  let status: DomainDataCompletionStatus = "BELUM_MENGISI";
  if (percentage >= 85) {
    status = "LENGKAP";
  } else if (percentage > 0) {
    status = "DRAFT";
  }

  return { completionPercentage: percentage, dataCompletionStatus: status };
}

export class MosqueEntity extends BaseEntity<MosqueProps> {
  private constructor(id: string, props: MosqueProps) {
    super(id, props);
  }

  static reconstitute(id: string, props: MosqueProps): MosqueEntity {
    return new MosqueEntity(id, props);
  }

  get ltmnuCode(): string | null {
    return this.props.ltmnuCode;
  }

  get name(): string {
    return this.props.name;
  }

  get version(): number {
    return this.props.version;
  }

  get publicationStatus(): DomainPublicationStatus {
    return this.props.publicationStatus;
  }

  get verificationStatus(): DomainVerificationStatus {
    return this.props.verificationStatus;
  }

  get completionPercentage(): number {
    return this.props.completionPercentage;
  }

  get dataCompletionStatus(): DomainDataCompletionStatus {
    return this.props.dataCompletionStatus;
  }

  toSnapshot(): Readonly<Record<string, unknown>> {
    return {
      name: this.props.name,
      popularName: this.props.popularName,
      type: this.props.type,
      foundedYear: this.props.foundedYear,
      simasRegistered: this.props.simasRegistered,
      simasNumber: this.props.simasNumber,
      districtCode: this.props.districtCode,
      subDistrictCode: this.props.subDistrictCode,
      fullAddress: this.props.fullAddress,
      phone: this.props.phone,
      landStatus: this.props.landStatus,
      keNuanIdentity: this.props.keNuanIdentity,
      strukturNu: this.props.strukturNu,
      amaliahAswaja: this.props.amaliahAswaja,
      tradisiKegiatan: this.props.tradisiKegiatan,
      typology: this.props.typology,
      capacity: this.props.capacity,
      karakteristikLingkungan: this.props.karakteristikLingkungan,
      fungsiUtama: this.props.fungsiUtama,
      socialMedia: this.props.socialMedia,
      version: this.props.version,
    };
  }

  private resolveNextVerificationStatus(): DomainVerificationStatus {
    if (
      this.props.verificationStatus === "BELUM_MENGISI" ||
      this.props.verificationStatus === "TERVERIFIKASI"
    ) {
      return "DRAFT";
    }
    return this.props.verificationStatus;
  }

  applyStep1(input: SaveStep1Input): MosqueEntity {
    const nextProps: MosqueProps = {
      ...this.props,
      name: input.name.trim(),
      popularName: input.popularName?.trim() || null,
      type: input.type,
      foundedYear: input.foundedYear ?? null,
      simasRegistered: input.simasRegistered,
      simasNumber: input.simasRegistered ? input.simasNumber?.trim() || null : null,
      shortDescription: input.shortDescription?.trim() || null,
      districtCode: input.districtCode,
      subDistrictCode: input.subDistrictCode,
      fullAddress: input.fullAddress.trim(),
      postalCode: input.postalCode?.trim() || null,
      googleMapsUrl: input.googleMapsUrl?.trim() || null,
      latitude: input.latitude ?? null,
      longitude: input.longitude ?? null,
      phone: input.phone?.trim() || null,
      email: input.email?.trim() || null,
      founders: input.founders?.trim() || null,
      history: input.history?.trim() || null,
      landStatus: input.landStatus?.trim() || null,
      landAreaSqm: input.landAreaSqm ?? null,
      buildingStatus: input.buildingStatus?.trim() || null,
      aiwCertificateNumber: input.aiwCertificateNumber?.trim() || null,
      verificationStatus: this.resolveNextVerificationStatus(),
      version: this.props.version + 1,
    };
    return new MosqueEntity(this.id, {
      ...nextProps,
      ...computeCompletion(nextProps),
    });
  }

  applyStep2(input: SaveStep2Input): MosqueEntity {
    const nextProps: MosqueProps = {
      ...this.props,
      keNuanIdentity: input.keNuanIdentity.trim(),
      strukturNu: [...new Set(input.strukturNu)],
      amaliahAswaja: [...new Set(input.amaliahAswaja)],
      tradisiKegiatan: [...new Set(input.tradisiKegiatan)],
      fiqhMadzhab: input.fiqhMadzhab?.trim() || null,
      aqidahGuideline: input.aqidahGuideline?.trim() || null,
      tasawufReference: input.tasawufReference?.trim() || null,
      verificationStatus: this.resolveNextVerificationStatus(),
      version: this.props.version + 1,
    };
    return new MosqueEntity(this.id, {
      ...nextProps,
      ...computeCompletion(nextProps),
    });
  }

  applyStep3(input: SaveStep3Input): MosqueEntity {
    const nextProps: MosqueProps = {
      ...this.props,
      typology: input.typology.trim(),
      capacity: input.capacity,
      karakteristikLingkungan: [...new Set(input.karakteristikLingkungan)],
      fungsiUtama: [...new Set(input.fungsiUtama)],
      verificationStatus: this.resolveNextVerificationStatus(),
      version: this.props.version + 1,
    };
    return new MosqueEntity(this.id, {
      ...nextProps,
      ...computeCompletion(nextProps),
    });
  }

  applyStep5(input: SaveStep5Input): MosqueEntity {
    const cleaned = input.socialMedia
      .filter((item) => item.handleOrUrl.trim().length > 0)
      .map((item) => ({
        platform: item.platform.trim().toUpperCase(),
        handleOrUrl: item.handleOrUrl.trim(),
      }));

    const nextProps: MosqueProps = {
      ...this.props,
      socialMedia: cleaned,
      verificationStatus: this.resolveNextVerificationStatus(),
      version: this.props.version + 1,
    };
    return new MosqueEntity(this.id, {
      ...nextProps,
      ...computeCompletion(nextProps),
    });
  }

  canSubmitForVerification(): Result<true, ValidationError> {
    if (!SUBMITTABLE_STATUSES.includes(this.props.verificationStatus)) {
      return err(
        new ValidationError(
          `Masjid berstatus ${this.props.verificationStatus} tidak dapat diajukan verifikasi ulang saat ini.`,
        ),
      );
    }

    const missingFields: string[] = [];
    if (!this.props.name.trim()) missingFields.push("Nama Masjid");
    if (!this.props.fullAddress.trim()) missingFields.push("Alamat Lengkap");
    if (!this.props.phone?.trim()) missingFields.push("No. Telepon/WA");
    if (!this.props.keNuanIdentity?.trim()) {
      missingFields.push("Identitas Ke-NU-an");
    }
    if (!this.props.typology?.trim()) missingFields.push("Tipologi Masjid");

    if (missingFields.length > 0) {
      return err(
        new ValidationError(
          `Lengkapi data wajib berikut sebelum mengajukan verifikasi: ${missingFields.join(", ")}.`,
          { profile: missingFields },
        ),
      );
    }

    return ok(true);
  }

  toProfileDTO(): MosqueProfileDTO {
    return {
      id: this.id,
      ...this.props,
    };
  }
}
