import {
  BarChart3,
  CalendarRange,
  Check,
  CheckCircle2,
  FilePlus2,
  Flag,
  Globe,
  HelpCircle,
  Home,
  LayoutDashboard,
  ShieldCheck,
  Signpost,
  UserCog,
} from "lucide-react";
import { PengurusIcon, MasjidIcon, FasilitasIcon } from "@/shared-ui/components/Icons";
import type { ElementType } from "react";
import { UserRole } from "@/libs/enums";
import { canAccess } from "@/security/fieldGuard";
import type { Permission } from "@/security/rbacConfig";

export type SidebarBadgeTone = "primary" | "emerald" | "warning" | "neutral";

export interface SidebarItemBadge {
  readonly label: string;
  readonly tone?: SidebarBadgeTone;
}

export interface SidebarItem {
  readonly label: string;
  readonly path?: string;
  readonly icon?: ElementType;
  readonly permission?: Permission;
  readonly badge?: SidebarItemBadge;
  readonly external?: boolean;
  readonly activeMatchPrefixes?: readonly string[];
  readonly children?: readonly SidebarItem[];
}

export interface SidebarGroup {
  readonly label?: string;
  readonly items: readonly SidebarItem[];
}

function filterItemsByPermission(
  items: readonly SidebarItem[],
  role: UserRole,
): readonly SidebarItem[] {
  return items.filter((item) => !item.permission || canAccess(role, item.permission));
}

export function getSidebarMenu(role: UserRole, hasMosque: boolean): SidebarGroup[] {
  if (role === UserRole.ADMIN_LTMNU) {
    const adminGroups: SidebarGroup[] = [
      {
        label: "MENU ADMINISTRATOR",
        items: [
          {
            label: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard,
            permission: "dashboard:view",
          },
          {
            label: "Verifikasi Pendaftaran",
            path: "/dashboard/verifications",
            icon: Check,
            permission: "registration:verify",
          },
          {
            label: "Pengajuan Publikasi",
            path: "/dashboard/publication-request",
            icon: FilePlus2,
            permission: "mosque:publication:request",
            activeMatchPrefixes: ["/dashboard/publication-request"],
          },
          {
            label: "Pengajuan Papanisasi",
            path: "/dashboard/papanisasi",
            icon: Signpost,
            permission: "mosque:papanisasi:read",
            activeMatchPrefixes: ["/dashboard/papanisasi"],
          },
          {
            label: "Laporan dan Statistik",
            path: "/dashboard/reports",
            icon: BarChart3,
            permission: "mosque:list:admin",
          },
        ],
      },
    ];
    return adminGroups
      .map((group) => ({
        ...group,
        items: filterItemsByPermission(group.items, role),
      }))
      .filter((group) => group.items.length > 0);
  }

  if (role === UserRole.SUPER_ADMIN) {
    const superAdminGroups: SidebarGroup[] = [
      {
        label: "MENU UTAMA",
        items: [
          {
            label: "Dashboard",
            path: "/dashboard",
            icon: LayoutDashboard,
            permission: "dashboard:view",
          },
          {
            label: "Data Masjid",
            path: "/dashboard/mosques",
            icon: MasjidIcon,
            permission: "mosque:list:admin",
            activeMatchPrefixes: ["/dashboard/mosques"],
          },
          {
            label: "Verifikasi Pendaftaran",
            path: "/dashboard/verifications",
            icon: ShieldCheck,
            permission: "registration:verify",
          },
          {
            label: "Persetujuan Verifikasi",
            path: "/dashboard/approvals",
            icon: Check,
            permission: "mosque:approve:final",
          },
          {
            label: "Persetujuan Publikasi",
            path: "/dashboard/publications",
            icon: Flag,
            permission: "mosque:publication:manage",
            activeMatchPrefixes: ["/dashboard/publications"],
          },
          {
            label: "Persetujuan Papanisasi",
            path: "/dashboard/papanisasi",
            icon: Signpost,
            permission: "mosque:papanisasi:read",
            activeMatchPrefixes: ["/dashboard/papanisasi"],
          },
        ],
      },
      {
        label: "ADMINISTRASI",
        items: [
          {
            label: "Laporan dan Statistik",
            path: "/dashboard/reports",
            icon: BarChart3,
            permission: "mosque:list:admin",
          },
          {
            label: "Kelola Pengguna",
            path: "/dashboard/users",
            icon: UserCog,
            permission: "user:manage",
          },
        ],
      },
    ];
    return superAdminGroups
      .map((group) => ({
        ...group,
        items: filterItemsByPermission(group.items, role),
      }))
      .filter((group) => group.items.length > 0);
  }

  if (role === UserRole.PENGURUS_MASJID) {
    const pengurusGroups: SidebarGroup[] = [
      {
        label: "MENU UTAMA",
        items: [
          {
            label: "Dashboard",
            path: "/dashboard",
            icon: Home,
            permission: "dashboard:view",
          },
          {
            label: "Profil Masjid",
            path: "/dashboard/profile",
            icon: MasjidIcon,
            permission: "mosque:profile:manage",
          },
          {
            label: "Data Takmir",
            path: "/dashboard/takmirs",
            icon: PengurusIcon,
            permission: "takmir:manage",
          },
          {
            label: "Data Fasilitas",
            path: "/dashboard/facilities",
            icon: FasilitasIcon,
            permission: "facility:manage",
          },
          {
            label: "Data Kegiatan",
            path: "/dashboard/activities",
            icon: CalendarRange,
            permission: "activity:manage",
          },
        ],
      },
      {
        label: "ADMINISTRASI",
        items: [
          {
            label: "Bantuan & Panduan",
            path: "/dashboard/help",
            icon: HelpCircle,
            permission: "help:view",
          },
        ],
      },
    ];
    return pengurusGroups
      .map((group) => ({
        ...group,
        items: filterItemsByPermission(group.items, role),
      }))
      .filter((group) => group.items.length > 0);
  }

  const mainItems: SidebarItem[] = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: Home,
      permission: "dashboard:view",
    },
  ];

  if (hasMosque) {
    mainItems.push(
      {
        label: "Profil Masjid",
        path: "/dashboard/profile",
        icon: MasjidIcon,
        permission: "mosque:profile:manage",
      },
      {
        label: "Data Takmir",
        path: "/dashboard/takmirs",
        icon: PengurusIcon,
        permission: "takmir:manage",
      },
      {
        label: "Data Fasilitas",
        path: "/dashboard/facilities",
        icon: FasilitasIcon,
        permission: "facility:manage",
      },
      {
        label: "Data Kegiatan",
        path: "/dashboard/activities",
        icon: CalendarRange,
        permission: "activity:manage",
      },
    );
  }

  mainItems.push(
    {
      label: "Verifikasi Pendaftaran",
      path: "/dashboard/verifications",
      icon: ShieldCheck,
      permission: "registration:verify",
    },
    {
      label: "Data Masjid",
      path: "/dashboard/mosques",
      icon: MasjidIcon,
      permission: "mosque:list:admin",
      activeMatchPrefixes: ["/dashboard/mosques"],
    },
  );

  const rawGroups: SidebarGroup[] = [
    {
      label: "MENU UTAMA",
      items: mainItems,
    },
    {
      label: "OTORITAS SUPER ADMIN",
      items: [
        {
          label: "Persetujuan Verifikasi",
          path: "/dashboard/approvals",
          icon: CheckCircle2,
          permission: "mosque:approve:final",
        },
        {
          label: "Publikasi Portal",
          path: "/dashboard/publications",
          icon: Globe,
          permission: "mosque:publication:manage",
        },
        {
          label: "Manajemen Akun",
          path: "/dashboard/users",
          icon: UserCog,
          permission: "user:manage",
        },
      ],
    },
    {
      label: "ADMINISTRASI",
      items: [
        {
          label: "Bantuan & Panduan",
          path: "/dashboard/help",
          icon: HelpCircle,
          permission: "help:view",
        },
      ],
    },
  ];

  return rawGroups
    .map((group) => ({
      ...group,
      items: filterItemsByPermission(group.items, role),
    }))
    .filter((group) => group.items.length > 0);
}