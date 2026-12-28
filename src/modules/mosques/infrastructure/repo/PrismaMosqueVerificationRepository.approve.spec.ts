import { beforeEach, describe, expect, it, vi } from "vitest";
import { VerificationStatus } from "@/libs/enums";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    $executeRaw: vi.fn(),
    mosque: {
      findUnique: vi.fn(),
      findMany: vi.fn(),
      update: vi.fn(),
    },
    verificationLog: {
      create: vi.fn(),
    },
    auditLog: {
      create: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/libs/prisma", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/libs/prisma")>();
  return {
    ...actual,
    prisma: mockPrisma,
  };
});

describe("PrismaMosqueVerificationRepository.transitionVerificationAtomic", () => {
  let repo: PrismaMosqueVerificationRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(
      async (callback: (tx: typeof mockPrisma) => Promise<unknown>) => callback(mockPrisma),
    );
    repo = new PrismaMosqueVerificationRepository();
  });

  it("generates gap-free MAX + 1 ltmnuCode inside transaction when approved as TERVERIFIKASI", async () => {
    mockPrisma.$executeRaw.mockResolvedValue(1);
    mockPrisma.mosque.findUnique.mockResolvedValue({
      id: "mosque-draft-10",
      ltmnuCode: null,
      type: "MASJID",
      districtCode: "367106",
      subDistrictCode: "3671061007",
    });
    mockPrisma.mosque.findMany.mockResolvedValue([
      { ltmnuCode: "LTMNU-MA-T1 367101100100001" },
      { ltmnuCode: "LTMNU-MU-T2 367103100200005" },
      { ltmnuCode: "LTMNU-MA-T1 367102100300003" },
    ]);
    mockPrisma.mosque.update.mockResolvedValue({});
    mockPrisma.verificationLog.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const res = await repo.transitionVerificationAtomic({
      mosqueId: "mosque-draft-10",
      fromStatus: VerificationStatus.DIREKOMENDASIKAN,
      toStatus: VerificationStatus.TERVERIFIKASI,
      adminId: null,
      superAdminId: "sa-1",
      notes: "Lolos verifikasi akhir",
      auditAction: "MOSQUE_SUPERADMIN_TERVERIFIKASI",
      audit: {
        userId: "sa-1",
        ipHash: "hash-1",
        userAgent: "Vitest",
      },
    });

    expect(mockPrisma.$transaction).toHaveBeenCalledOnce();
    expect(mockPrisma.$executeRaw).toHaveBeenCalledOnce();
    expect(res).toEqual({
      ltmnuCode: "LTMNU-MA-T1 367106100700006",
    });
    expect(mockPrisma.mosque.update).toHaveBeenCalledWith({
      where: { id: "mosque-draft-10" },
      data: expect.objectContaining({
        verificationStatus: VerificationStatus.TERVERIFIKASI,
        ltmnuCode: "LTMNU-MA-T1 367106100700006",
      }),
    });
  });

  it("preserves existing ltmnuCode if mosque was already assigned one", async () => {
    mockPrisma.$executeRaw.mockResolvedValue(1);
    mockPrisma.mosque.findUnique.mockResolvedValue({
      id: "mosque-1",
      ltmnuCode: "LTMNU-MA-T1 367106100700009",
      type: "MASJID",
      districtCode: "367106",
      subDistrictCode: "3671061007",
    });
    mockPrisma.mosque.update.mockResolvedValue({});
    mockPrisma.verificationLog.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const res = await repo.transitionVerificationAtomic({
      mosqueId: "mosque-1",
      fromStatus: VerificationStatus.DIREKOMENDASIKAN,
      toStatus: VerificationStatus.TERVERIFIKASI,
      adminId: null,
      superAdminId: "sa-1",
      notes: "Disetujui ulang",
      auditAction: "MOSQUE_SUPERADMIN_TERVERIFIKASI",
      audit: { userId: "sa-1", ipHash: null, userAgent: null },
    });

    expect(mockPrisma.mosque.findMany).not.toHaveBeenCalled();
    expect(res).toEqual({ ltmnuCode: "LTMNU-MA-T1 367106100700009" });
  });

  it("does not generate ltmnuCode when decision is PERLU_REVISI or DITOLAK", async () => {
    mockPrisma.mosque.update.mockResolvedValue({});
    mockPrisma.verificationLog.create.mockResolvedValue({});
    mockPrisma.auditLog.create.mockResolvedValue({});

    const res = await repo.transitionVerificationAtomic({
      mosqueId: "mosque-2",
      fromStatus: VerificationStatus.DIREKOMENDASIKAN,
      toStatus: VerificationStatus.PERLU_REVISI,
      adminId: null,
      superAdminId: "sa-1",
      notes: "Lengkapi dokumen",
      auditAction: "MOSQUE_SUPERADMIN_PERLU_REVISI",
      audit: { userId: "sa-1", ipHash: null, userAgent: null },
    });

    expect(mockPrisma.$executeRaw).not.toHaveBeenCalled();
    expect(mockPrisma.mosque.findUnique).not.toHaveBeenCalled();
    expect(res).toEqual({ ltmnuCode: null });
  });
});
