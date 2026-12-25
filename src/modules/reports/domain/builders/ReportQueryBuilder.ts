import type { Prisma } from "@/libs/prisma";
import type { ExportReportRequestDTO } from "@/modules/reports/domain/dto/ReportRequestDTO";
import type { NormalizedReportFilter } from "@/modules/reports/domain/types/ReportFilter";

export const REPORT_MOSQUE_INCLUDE = {
  district: {
    select: { code: true, name: true },
  },
  subDistrict: {
    select: { code: true, name: true },
  },
  users: {
    where: { role: "PENGURUS_MASJID" },
    select: {
      name: true,
      email: true,
      phone: true,
    },
    orderBy: { createdAt: "asc" as const },
    take: 1,
  },
  keNuanItems: {
    select: {
      category: true,
      name: true,
    },
    orderBy: [{ category: "asc" as const }, { name: "asc" as const }],
  },
  characteristics: {
    select: {
      category: true,
      name: true,
    },
    orderBy: [{ category: "asc" as const }, { name: "asc" as const }],
  },
  takmirs: {
    where: { deletedAt: null },
    select: {
      id: true,
      fullName: true,
      gender: true,
      birthPlace: true,
      birthDate: true,
      lastEducation: true,
      pesantrenEducation: true,
      pesantrenName: true,
      phone: true,
      address: true,
      positions: {
        select: {
          primaryRole: true,
          bidang: true,
          additionalTasks: true,
          servicePeriod: true,
          isActive: true,
          competencies: true,
        },
        orderBy: { createdAt: "desc" as const },
      },
      nuAmanahs: {
        select: {
          orgType: true,
          orgName: true,
          orgLevel: true,
          position: true,
          servicePeriod: true,
        },
        orderBy: { createdAt: "desc" as const },
      },
    },
    orderBy: { fullName: "asc" as const },
  },
  facilities: {
    where: { deletedAt: null },
    select: {
      id: true,
      category: true,
      name: true,
      unit: true,
      qty: true,
      condition: true,
      notes: true,
    },
    orderBy: [{ category: "asc" as const }, { name: "asc" as const }],
  },
  activityAssessments: {
    select: {
      sectionCode: true,
      questionCode: true,
      answer: true,
      notes: true,
    },
    orderBy: [{ sectionCode: "asc" as const }, { questionCode: "asc" as const }],
  },
  documents: {
    select: {
      id: true,
    },
  },
  socialMediaAccounts: {
    select: {
      id: true,
      platform: true,
      handleOrUrl: true,
    },
    orderBy: { platform: "asc" as const },
  },
  brandingRequests: {
    select: {
      type: true,
      status: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" as const },
    take: 1,
  },
  papanisasiRequests: {
    select: {
      status: true,
      submittedAt: true,
    },
    orderBy: { submittedAt: "desc" as const },
    take: 1,
  },
} satisfies Prisma.MosqueInclude;

export type ReportMosqueRecord = Prisma.MosqueGetPayload<{
  include: typeof REPORT_MOSQUE_INCLUDE;
}>;

export const ReportQueryBuilder = {
  buildFilter(input: ExportReportRequestDTO): NormalizedReportFilter {
    return {
      districtCode: input.districtCode?.trim() || undefined,
      districtName: input.districtName?.trim() || undefined,
      verificationStatus: input.verificationStatus?.trim() || undefined,
      type: input.mosqueType?.trim() || undefined,
    };
  },

  buildDetailedMosquesArgs(filter: NormalizedReportFilter = {}) {
    const where: Prisma.MosqueWhereInput = {};

    if (filter.mosqueId?.trim()) {
      where.id = filter.mosqueId.trim();
    }
    if (filter.districtCode?.trim()) {
      where.districtCode = filter.districtCode.trim();
    } else if (filter.districtName?.trim()) {
      where.district = { name: filter.districtName.trim() };
    }
    if (filter.verificationStatus?.trim()) {
      where.verificationStatus =
        filter.verificationStatus.trim() as Prisma.MosqueWhereInput["verificationStatus"];
    }
    if (filter.type?.trim()) {
      where.type = filter.type.trim() as Prisma.MosqueWhereInput["type"];
    }

    return {
      where,
      include: REPORT_MOSQUE_INCLUDE,
      orderBy: [{ district: { name: "asc" as const } }, { name: "asc" as const }],
    } satisfies Prisma.MosqueFindManyArgs;
  },
};
