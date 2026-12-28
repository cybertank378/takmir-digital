import { UserRole } from "@/libs/enums";
import type { Prisma } from "@/libs/prisma";

export interface DashboardQueryFilter {
  readonly districtCode?: string;
}

export function buildDashboardQuery(filter: DashboardQueryFilter = {}): DashboardQueryFilter {
  return {
    districtCode: filter.districtCode?.trim() || undefined,
  };
}

export const DASHBOARD_DISTRICT_SELECT = {
  code: true,
  name: true,
} as const satisfies Prisma.DistrictSelect;

export const DASHBOARD_MOSQUE_SELECT = {
  districtCode: true,
  verificationStatus: true,
} as const satisfies Prisma.MosqueSelect;

export const DASHBOARD_LATEST_USER_SELECT = {
  id: true,
  name: true,
  status: true,
  createdAt: true,
  mosque: {
    select: {
      name: true,
      district: { select: { name: true } },
    },
  },
} as const satisfies Prisma.UserSelect;

export type DashboardDistrictRow = Prisma.DistrictGetPayload<{
  select: typeof DASHBOARD_DISTRICT_SELECT;
}>;

export type DashboardMosqueRow = Prisma.MosqueGetPayload<{
  select: typeof DASHBOARD_MOSQUE_SELECT;
}>;

export type DashboardLatestUserRow = Prisma.UserGetPayload<{
  select: typeof DASHBOARD_LATEST_USER_SELECT;
}>;

export function buildDashboardDistrictsArgs(districtCode?: string) {
  return {
    ...(districtCode ? { where: { code: districtCode } } : {}),
    select: DASHBOARD_DISTRICT_SELECT,
    orderBy: { name: "asc" as const },
  } satisfies Prisma.DistrictFindManyArgs;
}

export function buildDashboardMosquesArgs(districtCode?: string) {
  return {
    ...(districtCode ? { where: { districtCode } } : {}),
    select: DASHBOARD_MOSQUE_SELECT,
  } satisfies Prisma.MosqueFindManyArgs;
}

export function buildDashboardStatusGroupArgs(districtCode?: string) {
  return {
    ...(districtCode ? { where: { districtCode } } : {}),
    by: ["verificationStatus" as const],
    _count: { _all: true as const },
  };
}

export function buildDashboardLatestUsersArgs(districtCode?: string) {
  return {
    where: {
      role: UserRole.PENGURUS_MASJID,
      ...(districtCode ? { mosque: { is: { districtCode } } } : {}),
    },
    select: DASHBOARD_LATEST_USER_SELECT,
    orderBy: { createdAt: "desc" as const },
    take: 5,
  } satisfies Prisma.UserFindManyArgs;
}
