export type DomainNuOrgType = "NU" | "BANOM" | "LEMBAGA";

export const NU_ORG_CATALOG: Readonly<
  Record<
    DomainNuOrgType,
    {
      readonly orgNames: readonly string[];
      readonly levels: readonly string[];
    }
  >
> = {
  NU: {
    orgNames: [
      "PBNU (Pengurus Besar NU)",
      "PWNU Banten",
      "LTMNU Kota Tangerang",
      "MWCNU Kecamatan",
      "PRNU (Pengurus Ranting NU)",
    ],
    levels: [
      "Pusat",
      "Wilayah (Provinsi)",
      "Cabang (Kota)",
      "Wakil Cabang (Kecamatan)",
      "Ranting (Kelurahan)",
    ],
  },
  BANOM: {
    orgNames: [
      "Muslimat NU",
      "Fatayat NU",
      "GP Ansor",
      "Banser",
      "IPNU",
      "IPPNU",
      "PMII",
      "Pagar Nusa",
      "JATMAN",
      "Lainnya",
    ],
    levels: [
      "Pusat",
      "Wilayah (Provinsi)",
      "Cabang (Kota)",
      "Wakil Cabang (Kecamatan)",
      "Ranting (Kelurahan)",
    ],
  },
  LEMBAGA: {
    orgNames: [
      "LTMNU (Lembaga Takmir Masjid NU)",
      "LDNU (Lembaga Dakwah NU)",
      "LP Ma'arif NU",
      "RMI NU",
      "LAZISNU",
      "LWPNU",
      "LBMNU",
    ],
    levels: [
      "Pusat",
      "Wilayah (Provinsi)",
      "Cabang (Kota)",
      "Wakil Cabang (Kecamatan)",
      "Ranting (Kelurahan)",
    ],
  },
};

export interface TakmirPositionDTO {
  readonly id: string;
  readonly takmirId: string;
  readonly mosqueId: string;
  readonly primaryRole: string;
  readonly bidang: readonly string[];
  readonly additionalTasks: string | null;
  readonly servicePeriod: string | null;
  readonly isActive: boolean;
  readonly competencies: readonly string[];
}

export interface TakmirNuAmanahDTO {
  readonly id: string;
  readonly takmirId: string;
  readonly takmirName: string;
  readonly orgType: DomainNuOrgType;
  readonly orgName: string;
  readonly orgLevel: string;
  readonly position: string;
  readonly servicePeriod: string | null;
  readonly notes: string | null;
}

export interface TakmirDTO {
  readonly id: string;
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
  readonly position: TakmirPositionDTO | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface UpsertTakmirInput {
  readonly id?: string;
  readonly mosqueId: string;
  readonly fullName: string;
  readonly gender?: string | null;
  readonly birthPlace?: string | null;
  readonly birthDate?: Date | null;
  readonly lastEducation?: string | null;
  readonly pesantrenEducation: boolean;
  readonly pesantrenName?: string | null;
  readonly phone: string;
  readonly address?: string | null;
  readonly primaryRole: string;
  readonly bidang: readonly string[];
  readonly additionalTasks?: string | null;
  readonly servicePeriod?: string | null;
  readonly isActive: boolean;
  readonly competencies: readonly string[];
}

export interface AddTakmirNuAmanahInput {
  readonly mosqueId: string;
  readonly takmirId: string;
  readonly orgType: DomainNuOrgType;
  readonly orgName: string;
  readonly orgLevel: string;
  readonly position: string;
  readonly servicePeriod?: string | null;
  readonly notes?: string | null;
}
