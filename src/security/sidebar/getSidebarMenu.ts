import {
  BarChart3,
  CalendarRange,
  Check,
  CheckCircle2,
  Database,
  FilePlus2,
  Flag,
  Globe,
  HelpCircle,
  Home,
  LayoutDashboard,
  ShieldCheck,
  Signpost,
  Sparkles,
  UserCog,
} from "lucide-react";
import type { ElementType } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole } from "@/libs/enums";
import { canAccess } from "@/security/fieldGuard";
import type { Permission } from "@/security/rbacConfig";
import { FasilitasIcon, MasjidIcon, PengurusIcon } from "@/shared-ui/components/Icons";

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
            path: APP_ROUTES.DASHBOARD,
            icon: LayoutDashboard,
            permission: "dashboard:view",
          },
          {
            label: "Verifikasi Pendaftaran",
            path: APP_ROUTES.DASHBOARD_VERIFICATIONS,
            icon: Check,
            permission: "registration:verify",
          },
          {
            label: "Pengajuan Publikasi",
            path: APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST,
            icon: FilePlus2,
            permission: "mosque:publication:request",
            activeMatchPrefixes: [APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST],
          },
          {
            label: "Pengajuan Papanisasi",
            path: APP_ROUTES.DASHBOARD_PAPANISASI,
            icon: Signpost,
            permission: "mosque:papanisasi:read",
            activeMatchPrefixes: [APP_ROUTES.DASHBOARD_PAPANISASI],
          },
          {
            label: "Laporan dan Statistik",
            path: APP_ROUTES.DASHBOARD_REPORTS,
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
            path: APP_ROUTES.DASHBOARD,
            icon: LayoutDashboard,
            permission: "dashboard:view",
          },
          {
            label: "Data Masjid",
            path: APP_ROUTES.DASHBOARD_MOSQUES,
            icon: MasjidIcon,
            permission: "mosque:list:admin",
            activeMatchPrefixes: [APP_ROUTES.DASHBOARD_MOSQUES],
          },
          {
            label: "Verifikasi Pendaftaran",
            path: APP_ROUTES.DASHBOARD_VERIFICATIONS,
            icon: ShieldCheck,
            permission: "registration:verify",
          },
          {
            label: "Persetujuan Verifikasi",
            path: APP_ROUTES.DASHBOARD_APPROVALS,
            icon: Check,
            permission: "mosque:approve:final",
          },
          {
            label: "Persetujuan Publikasi",
            path: APP_ROUTES.DASHBOARD_PUBLICATIONS,
            icon: Flag,
            permission: "mosque:publication:manage",
            activeMatchPrefixes: [APP_ROUTES.DASHBOARD_PUBLICATIONS],
          },
          {
            label: "Persetujuan Papanisasi",
            path: APP_ROUTES.DASHBOARD_PAPANISASI,
            icon: Signpost,
            permission: "mosque:papanisasi:read",
            activeMatchPrefixes: [APP_ROUTES.DASHBOARD_PAPANISASI],
          },
        ],
      },
      {
        label: "ADMINISTRASI",
        items: [
          {
            label: "Laporan dan Statistik",
            path: APP_ROUTES.DASHBOARD_REPORTS,
            icon: BarChart3,
            permission: "mosque:list:admin",
          },
          {
            label: "Kelola Pengguna",
            path: APP_ROUTES.DASHBOARD_USERS,
            icon: UserCog,
            permission: "user:manage",
          },
          {
            label: "Master Data",
            path: APP_ROUTES.DASHBOARD_MASTER_DATA,
            icon: Database,
            permission: "master-data:manage",
          },
          {
            label: "Catatan Rilis",
            path: APP_ROUTES.DASHBOARD_RELEASE_NOTES,
            icon: Sparkles,
            permission: "release-notes:manage",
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
            path: APP_ROUTES.DASHBOARD,
            icon: Home,
            permission: "dashboard:view",
          },
          {
            label: "Profil Masjid",
            path: APP_ROUTES.DASHBOARD_PROFILE,
            icon: MasjidIcon,
            permission: "mosque:profile:manage",
          },
          {
            label: "Data Takmir",
            path: APP_ROUTES.DASHBOARD_TAKMIRS,
            icon: PengurusIcon,
            permission: "takmir:manage",
          },
          {
            label: "Data Fasilitas",
            path: APP_ROUTES.DASHBOARD_FACILITIES,
            icon: FasilitasIcon,
            permission: "facility:manage",
          },
          {
            label: "Data Kegiatan",
            path: APP_ROUTES.DASHBOARD_ACTIVITIES,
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
            path: APP_ROUTES.DASHBOARD_HELP,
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
      path: APP_ROUTES.DASHBOARD,
      icon: Home,
      permission: "dashboard:view",
    },
  ];

  if (hasMosque) {
    mainItems.push(
      {
        label: "Profil Masjid",
        path: APP_ROUTES.DASHBOARD_PROFILE,
        icon: MasjidIcon,
        permission: "mosque:profile:manage",
      },
      {
        label: "Data Takmir",
        path: APP_ROUTES.DASHBOARD_TAKMIRS,
        icon: PengurusIcon,
        permission: "takmir:manage",
      },
      {
        label: "Data Fasilitas",
        path: APP_ROUTES.DASHBOARD_FACILITIES,
        icon: FasilitasIcon,
        permission: "facility:manage",
      },
      {
        label: "Data Kegiatan",
        path: APP_ROUTES.DASHBOARD_ACTIVITIES,
        icon: CalendarRange,
        permission: "activity:manage",
      },
    );
  }

  mainItems.push(
    {
      label: "Verifikasi Pendaftaran",
      path: APP_ROUTES.DASHBOARD_VERIFICATIONS,
      icon: ShieldCheck,
      permission: "registration:verify",
    },
    {
      label: "Data Masjid",
      path: APP_ROUTES.DASHBOARD_MOSQUES,
      icon: MasjidIcon,
      permission: "mosque:list:admin",
      activeMatchPrefixes: [APP_ROUTES.DASHBOARD_MOSQUES],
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
          path: APP_ROUTES.DASHBOARD_APPROVALS,
          icon: CheckCircle2,
          permission: "mosque:approve:final",
        },
        {
          label: "Publikasi Portal",
          path: APP_ROUTES.DASHBOARD_PUBLICATIONS,
          icon: Globe,
          permission: "mosque:publication:manage",
        },
        {
          label: "Manajemen Akun",
          path: APP_ROUTES.DASHBOARD_USERS,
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
          path: APP_ROUTES.DASHBOARD_HELP,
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
