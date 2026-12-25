import type { Prisma } from "@/libs/prisma";
import type {
  AddTakmirNuAmanahInput,
  UpsertTakmirInput,
} from "@/modules/takmirs/domain/types/TakmirTypes";

export interface TakmirQueryFilter {
  readonly mosqueId: string;
}

export function buildTakmirQuery(mosqueId: string): TakmirQueryFilter {
  return {
    mosqueId: mosqueId.trim(),
  };
}

export const TAKMIR_WITH_POSITION_INCLUDE = {
  positions: {
    orderBy: { createdAt: "desc" as const },
    take: 1,
  },
} as const satisfies Prisma.TakmirInclude;

export type TakmirWithPositionRow = Prisma.TakmirGetPayload<{
  include: typeof TAKMIR_WITH_POSITION_INCLUDE;
}>;

export const TAKMIR_NU_AMANAH_INCLUDE = {
  takmir: { select: { fullName: true } },
} as const satisfies Prisma.TakmirNuAmanahInclude;

export type TakmirNuAmanahWithTakmirRow = Prisma.TakmirNuAmanahGetPayload<{
  include: typeof TAKMIR_NU_AMANAH_INCLUDE;
}>;

export function buildListTakmirsByMosqueArgs(mosqueId: string) {
  return {
    where: { mosqueId, deletedAt: null },
    include: TAKMIR_WITH_POSITION_INCLUDE,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.TakmirFindManyArgs;
}

export function buildFindTakmirByIdArgs(takmirId: string) {
  return {
    where: { id: takmirId },
    include: TAKMIR_WITH_POSITION_INCLUDE,
  } satisfies Prisma.TakmirFindUniqueArgs;
}

export function buildUpdateTakmirArgs(input: UpsertTakmirInput & { readonly id: string }) {
  return {
    where: { id: input.id },
    data: {
      fullName: input.fullName,
      gender: input.gender ?? null,
      birthPlace: input.birthPlace ?? null,
      birthDate: input.birthDate ?? null,
      lastEducation: input.lastEducation ?? null,
      pesantrenEducation: input.pesantrenEducation,
      pesantrenName: input.pesantrenName ?? null,
      phone: input.phone,
      address: input.address ?? null,
    },
  } satisfies Prisma.TakmirUpdateArgs;
}

export function buildCreateTakmirArgs(input: UpsertTakmirInput) {
  return {
    data: {
      mosqueId: input.mosqueId,
      fullName: input.fullName,
      gender: input.gender ?? null,
      birthPlace: input.birthPlace ?? null,
      birthDate: input.birthDate ?? null,
      lastEducation: input.lastEducation ?? null,
      pesantrenEducation: input.pesantrenEducation,
      pesantrenName: input.pesantrenName ?? null,
      phone: input.phone,
      address: input.address ?? null,
    },
  } satisfies Prisma.TakmirCreateArgs;
}

export function buildFindTakmirPositionArgs(takmirId: string, mosqueId: string) {
  return {
    where: { takmirId, mosqueId },
  } satisfies Prisma.TakmirPositionFindFirstArgs;
}

export function buildUpdateTakmirPositionArgs(positionId: string, input: UpsertTakmirInput) {
  return {
    where: { id: positionId },
    data: {
      primaryRole: input.primaryRole,
      bidang: [...input.bidang],
      additionalTasks: input.additionalTasks ?? null,
      servicePeriod: input.servicePeriod ?? null,
      isActive: input.isActive,
      competencies: [...input.competencies],
    },
  } satisfies Prisma.TakmirPositionUpdateArgs;
}

export function buildCreateTakmirPositionArgs(takmirId: string, input: UpsertTakmirInput) {
  return {
    data: {
      takmirId,
      mosqueId: input.mosqueId,
      primaryRole: input.primaryRole,
      bidang: [...input.bidang],
      additionalTasks: input.additionalTasks ?? null,
      servicePeriod: input.servicePeriod ?? null,
      isActive: input.isActive,
      competencies: [...input.competencies],
    },
  } satisfies Prisma.TakmirPositionCreateArgs;
}

export function buildUpdateTakmirPositionStatusArgs(positionId: string, isActive: boolean) {
  return {
    where: { id: positionId },
    data: { isActive },
  } satisfies Prisma.TakmirPositionUpdateArgs;
}

export function buildSoftDeleteTakmirArgs(takmirId: string, mosqueId: string, deletedAt: Date) {
  return {
    where: { id: takmirId, mosqueId },
    data: { deletedAt },
  } satisfies Prisma.TakmirUpdateManyArgs;
}

export function buildListNuAmanahsByMosqueArgs(mosqueId: string) {
  return {
    where: {
      takmir: {
        mosqueId,
        deletedAt: null,
      },
    },
    include: TAKMIR_NU_AMANAH_INCLUDE,
    orderBy: { createdAt: "desc" as const },
  } satisfies Prisma.TakmirNuAmanahFindManyArgs;
}

export function buildCreateNuAmanahArgs(input: AddTakmirNuAmanahInput) {
  return {
    data: {
      takmirId: input.takmirId,
      orgType: input.orgType,
      orgName: input.orgName,
      orgLevel: input.orgLevel,
      position: input.position,
      servicePeriod: input.servicePeriod ?? null,
      notes: input.notes ?? null,
    },
    include: TAKMIR_NU_AMANAH_INCLUDE,
  } satisfies Prisma.TakmirNuAmanahCreateArgs;
}

export function buildFindNuAmanahByIdArgs(amanahId: string) {
  return {
    where: { id: amanahId },
    select: {
      id: true,
      takmir: { select: { mosqueId: true } },
    },
  } satisfies Prisma.TakmirNuAmanahFindUniqueArgs;
}

export function buildDeleteNuAmanahArgs(amanahId: string) {
  return {
    where: { id: amanahId },
  } satisfies Prisma.TakmirNuAmanahDeleteArgs;
}
