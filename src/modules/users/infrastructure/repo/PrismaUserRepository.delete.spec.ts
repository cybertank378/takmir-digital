import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";

const { mockPrisma } = vi.hoisted(() => ({
  mockPrisma: {
    user: {
      findUnique: vi.fn(),
      count: vi.fn(),
      delete: vi.fn(),
    },
    mosque: {
      delete: vi.fn(),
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

describe("PrismaUserRepository.delete", () => {
  let repo: PrismaUserRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    mockPrisma.$transaction.mockImplementation(
      async (callback: (tx: typeof mockPrisma) => Promise<unknown>) => callback(mockPrisma),
    );
    repo = new PrismaUserRepository();
  });

  it("deletes the registered mosque before deleting the sole PENGURUS_MASJID user in one transaction", async () => {
    const callOrder: string[] = [];
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-pengurus-1",
      role: UserRole.PENGURUS_MASJID,
      mosqueId: "mosque-1",
    });
    mockPrisma.user.count.mockResolvedValue(0);
    mockPrisma.mosque.delete.mockImplementation(async () => {
      callOrder.push("mosque.delete");
      return { id: "mosque-1" };
    });
    mockPrisma.user.delete.mockImplementation(async () => {
      callOrder.push("user.delete");
      return { id: "user-pengurus-1" };
    });

    await repo.delete("user-pengurus-1");

    expect(mockPrisma.$transaction).toHaveBeenCalledOnce();
    expect(mockPrisma.user.count).toHaveBeenCalledWith({
      where: {
        mosqueId: "mosque-1",
        id: { not: "user-pengurus-1" },
      },
    });
    expect(mockPrisma.mosque.delete).toHaveBeenCalledWith({
      where: { id: "mosque-1" },
    });
    expect(mockPrisma.user.delete).toHaveBeenCalledWith({
      where: { id: "user-pengurus-1" },
    });
    expect(callOrder).toEqual(["mosque.delete", "user.delete"]);
  });

  it("keeps the mosque when another user is still linked to the same mosque", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-pengurus-1",
      role: UserRole.PENGURUS_MASJID,
      mosqueId: "mosque-1",
    });
    mockPrisma.user.count.mockResolvedValue(1);
    mockPrisma.user.delete.mockResolvedValue({ id: "user-pengurus-1" });

    await repo.delete("user-pengurus-1");

    expect(mockPrisma.mosque.delete).not.toHaveBeenCalled();
    expect(mockPrisma.user.delete).toHaveBeenCalledWith({
      where: { id: "user-pengurus-1" },
    });
  });

  it("deletes ADMIN_LTMNU user without calling mosque.delete", async () => {
    mockPrisma.user.findUnique.mockResolvedValue({
      id: "user-admin-1",
      role: UserRole.ADMIN_LTMNU,
      mosqueId: null,
    });
    mockPrisma.user.delete.mockResolvedValue({ id: "user-admin-1" });

    await repo.delete("user-admin-1");

    expect(mockPrisma.user.count).not.toHaveBeenCalled();
    expect(mockPrisma.mosque.delete).not.toHaveBeenCalled();
    expect(mockPrisma.user.delete).toHaveBeenCalledWith({
      where: { id: "user-admin-1" },
    });
  });
});
