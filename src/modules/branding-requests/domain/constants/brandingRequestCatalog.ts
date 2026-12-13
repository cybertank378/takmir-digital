import { APP_ROUTES } from "@/libs/Constants";
import type { DomainBrandingRequestType } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import type { LtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

export interface BrandingRequestPackageSpec {
  readonly value: DomainBrandingRequestType;
  readonly optionNumber: 1 | 2 | 3;
  readonly targetTier: LtmnuRegistrationTier;
  readonly title: string;
  readonly shortLabel: string;
  readonly description: string;
  readonly flowTitle: string;
  readonly flowSummary: string;
  readonly waitingInfo: string;
  readonly includesPublication: boolean;
  readonly includesQrSticker: boolean;
  readonly includesPapanisasi: boolean;
  readonly scopes: readonly string[];
  readonly notificationCategory: "PUBLICATION" | "BRANDING";
  readonly adminActionUrl: string;
  readonly superAdminActionUrl: string;
}

const PUBLIKASI_PORTAL_PACKAGE: BrandingRequestPackageSpec = {
  value: "PUBLIKASI_PORTAL",
  optionNumber: 1,
  targetTier: "T1",
  title: "1. Publikasi Masjid/Mushollah Berkarakter ASWAJA di Portal Publik saja.",
  shortLabel: "Publikasi Masjid/Mushollah Berkarakter ASWAJA di Portal Publik",
  description:
    "Menampilkan profil resmi Masjid/Mushollah berkarakter ASWAJA pada Portal Publik TakmirDigital LTMNU Kota Tangerang tanpa pencetakan stiker QR maupun papanisasi.",
  flowTitle: "Alur Proses Publikasi Portal Publik",
  flowSummary:
    "Pengajuan publikasi Anda akan diperiksa oleh Admin LTMNU (termasuk verifikasi dokumentasi pendukung), kemudian diteruskan ke Super Admin untuk persetujuan tayang di Portal Publik.",
  waitingInfo:
    "Setiap pembaruan status (pengajuan diterima, diteruskan ke Super Admin, hingga disetujui/ditolak) akan dikirim otomatis melalui WhatsApp dan Lonceng Notifikasi.",
  includesPublication: true,
  includesQrSticker: false,
  includesPapanisasi: false,
  scopes: ["Portal Publik ASWAJA"],
  notificationCategory: "PUBLICATION",
  adminActionUrl: APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST,
  superAdminActionUrl: APP_ROUTES.DASHBOARD_PUBLICATIONS,
};

const QR_CODE_LTMNU_PACKAGE: BrandingRequestPackageSpec = {
  value: "QR_CODE_LTMNU",
  optionNumber: 2,
  targetTier: "T2",
  title: "2. Publikasi dan Pencetak Sticker QR-LTMNU.",
  shortLabel: "Publikasi & Pencetakan Stiker QR-LTMNU",
  description:
    "Menampilkan profil Masjid/Mushollah berkarakter ASWAJA di Portal Publik sekaligus permohonan pencetakan Stiker QR-LTMNU Kota Tangerang.",
  flowTitle: "Alur Proses Publikasi & Pencetakan Stiker QR-LTMNU",
  flowSummary:
    "Admin LTMNU meninjau kelengkapan data & publikasi masjid, lalu meneruskan permohonan ke Super Admin untuk persetujuan publikasi dan penerbitan/pencetakan Stiker QR-LTMNU.",
  waitingInfo:
    "Setelah disetujui Super Admin, profil tayang di Portal Publik dan Stiker QR-LTMNU siap dicetak. Informasi perkembangan dikirim otomatis via WhatsApp dan Lonceng Notifikasi.",
  includesPublication: true,
  includesQrSticker: true,
  includesPapanisasi: false,
  scopes: ["Portal Publik ASWAJA", "Stiker QR-LTMNU"],
  notificationCategory: "BRANDING",
  adminActionUrl: APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST,
  superAdminActionUrl: APP_ROUTES.DASHBOARD_PUBLICATIONS,
};

const PLANG_PAPANISASI_PACKAGE: BrandingRequestPackageSpec = {
  value: "PLANG_PAPANISASI",
  optionNumber: 3,
  targetTier: "T3",
  title: "3. Publikasi, Cetak QR, dan Permohonan Papanisasi.",
  shortLabel: "Publikasi, Cetak QR, & Permohonan Papanisasi",
  description:
    "Paket lengkap meliputi publikasi di Portal Publik, pencetakan Stiker QR-LTMNU, serta permohonan pengadaan/pemasangan Plang Papanisasi Masjid/Mushollah NU.",
  flowTitle: "Informasi Alur & Waktu Tunggu Publikasi, Cetak QR, & Papanisasi",
  flowSummary:
    "Setelah Anda mengirim pengajuan, Admin LTMNU akan mengambil dokumen pendukung dan foto posisi penempatan plang di lokasi masjid, lalu meneruskannya kepada Super Admin untuk proses persetujuan.",
  waitingInfo:
    "Proses ini memiliki waktu tunggu sesuai antrean verifikasi lapangan, publikasi, cetak QR, dan persetujuan papanisasi. Setiap perubahan status diberitahukan otomatis melalui WhatsApp dan Lonceng Notifikasi.",
  includesPublication: true,
  includesQrSticker: true,
  includesPapanisasi: true,
  scopes: ["Portal Publik ASWAJA", "Stiker QR-LTMNU", "Plang Papanisasi"],
  notificationCategory: "BRANDING",
  adminActionUrl: APP_ROUTES.DASHBOARD_PAPANISASI,
  superAdminActionUrl: APP_ROUTES.DASHBOARD_PAPANISASI,
};

export const BRANDING_REQUEST_PACKAGES: readonly BrandingRequestPackageSpec[] = [
  PUBLIKASI_PORTAL_PACKAGE,
  QR_CODE_LTMNU_PACKAGE,
  PLANG_PAPANISASI_PACKAGE,
] as const;

const PACKAGE_MAP: Readonly<Record<DomainBrandingRequestType, BrandingRequestPackageSpec>> = {
  PUBLIKASI_PORTAL: PUBLIKASI_PORTAL_PACKAGE,
  QR_CODE_LTMNU: QR_CODE_LTMNU_PACKAGE,
  PLANG_PAPANISASI: PLANG_PAPANISASI_PACKAGE,
};

export function getBrandingRequestPackage(
  type: DomainBrandingRequestType,
): BrandingRequestPackageSpec {
  return PACKAGE_MAP[type];
}

export function getBrandingRequestLabel(type: DomainBrandingRequestType): string {
  return PACKAGE_MAP[type].shortLabel;
}
