import type { UserRole } from "@/libs/enums";

export type Permission =
  | "dashboard:view"
  | "mosque:profile:manage"
  | "takmir:manage"
  | "facility:manage"
  | "activity:manage"
  | "branding:request"
  | "registration:verify"
  | "mosque:list:admin"
  | "mosque:review"
  | "mosque:approve:final"
  | "mosque:publication:request"
  | "mosque:publication:manage"
  | "mosque:papanisasi:read"
  | "mosque:papanisasi:create"
  | "mosque:papanisasi:approve"
  | "user:manage"
  | "master-data:manage"
  | "release-notes:manage"
  | "help:view";

export interface RoleMetadata {
  readonly label: string;
  readonly description: string;
  readonly permissions: readonly Permission[];
}

export const roleConfig: Readonly<Record<UserRole, RoleMetadata>> = {
  SUPER_ADMIN: {
    label: "Super Admin LTMNU",
    description: "Otoritas pengesahan akhir verifikasi, publikasi portal, dan manajemen akun.",
    permissions: [
      "dashboard:view",
      "registration:verify",
      "mosque:list:admin",
      "mosque:review",
      "mosque:approve:final",
      "mosque:publication:manage",
      "mosque:papanisasi:read",
      "mosque:papanisasi:approve",
      "user:manage",
      "master-data:manage",
      "release-notes:manage",
      "help:view",
    ],
  },
  ADMIN_LTMNU: {
    label: "Admin LTMNU",
    description: "Pemeriksaan pendaftaran pengurus dan kelengkapan data masjid Kota Tangerang.",
    permissions: [
      "dashboard:view",
      "registration:verify",
      "mosque:list:admin",
      "mosque:review",
      "mosque:publication:request",
      "mosque:papanisasi:read",
      "mosque:papanisasi:create",
      "help:view",
    ],
  },
  PENGURUS_MASJID: {
    label: "Pengurus Masjid",
    description: "Pengelola profil, takmir, fasilitas, kegiatan, dan pengajuan QR/Plang masjid.",
    permissions: [
      "dashboard:view",
      "mosque:profile:manage",
      "takmir:manage",
      "facility:manage",
      "activity:manage",
      "branding:request",
      "help:view",
    ],
  },
};

export const ROUTE_PERMISSION_RULES: readonly {
  readonly prefix: string;
  readonly permission: Permission;
}[] = [
  { prefix: "/dashboard/approvals", permission: "mosque:approve:final" },
  { prefix: "/dashboard/publication-request", permission: "mosque:publication:request" },
  { prefix: "/dashboard/publications", permission: "mosque:publication:manage" },
  { prefix: "/dashboard/papanisasi", permission: "mosque:papanisasi:read" },
  { prefix: "/dashboard/users", permission: "user:manage" },
  { prefix: "/dashboard/master-data", permission: "master-data:manage" },
  { prefix: "/dashboard/release-notes", permission: "release-notes:manage" },
  { prefix: "/dashboard/verifications", permission: "registration:verify" },
  { prefix: "/dashboard/mosques", permission: "mosque:list:admin" },
  { prefix: "/dashboard/reports", permission: "mosque:list:admin" },
  { prefix: "/dashboard/profile", permission: "mosque:profile:manage" },
  { prefix: "/dashboard/takmirs", permission: "takmir:manage" },
  { prefix: "/dashboard/facilities", permission: "facility:manage" },
  { prefix: "/dashboard/activities", permission: "activity:manage" },
  { prefix: "/dashboard/qr-card", permission: "dashboard:view" },
  { prefix: "/dashboard/help", permission: "help:view" },
  { prefix: "/dashboard", permission: "dashboard:view" },
];
