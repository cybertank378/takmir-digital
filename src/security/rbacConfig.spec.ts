import { describe, expect, it } from "vitest";
import { UserRole } from "@/libs/enums";
import { canAccess, canAccessAny, canAccessRoute } from "@/security/fieldGuard";
import { getSidebarMenu } from "@/security/sidebar/getSidebarMenu";

describe("RBAC fieldGuard & getSidebarMenu", () => {
  it("enforces Segregation of Duties between ADMIN_LTMNU and SUPER_ADMIN", () => {
    expect(canAccess(UserRole.ADMIN_LTMNU, "registration:verify")).toBe(true);
    expect(canAccess(UserRole.ADMIN_LTMNU, "mosque:review")).toBe(true);
    expect(canAccess(UserRole.ADMIN_LTMNU, "mosque:approve:final")).toBe(false);
    expect(canAccess(UserRole.ADMIN_LTMNU, "mosque:publication:manage")).toBe(false);
    expect(canAccess(UserRole.ADMIN_LTMNU, "user:manage")).toBe(false);
    expect(canAccess(UserRole.ADMIN_LTMNU, "master-data:manage")).toBe(false);

    expect(canAccess(UserRole.SUPER_ADMIN, "mosque:approve:final")).toBe(true);
    expect(canAccess(UserRole.SUPER_ADMIN, "mosque:publication:manage")).toBe(true);
    expect(canAccess(UserRole.SUPER_ADMIN, "user:manage")).toBe(true);
    expect(canAccess(UserRole.SUPER_ADMIN, "master-data:manage")).toBe(true);
    expect(canAccess(UserRole.SUPER_ADMIN, "mosque:profile:manage")).toBe(false);
  });

  it("checks canAccessAny across permission lists", () => {
    expect(canAccessAny(UserRole.PENGURUS_MASJID, ["user:manage", "mosque:profile:manage"])).toBe(
      true,
    );
    expect(canAccessAny(UserRole.PENGURUS_MASJID, ["user:manage", "mosque:approve:final"])).toBe(
      false,
    );
  });

  it("enforces route-level permissions via canAccessRoute", () => {
    expect(canAccessRoute(UserRole.PENGURUS_MASJID, "/dashboard")).toBe(true);
    expect(canAccessRoute(UserRole.PENGURUS_MASJID, "/dashboard/facilities")).toBe(true);
    expect(canAccessRoute(UserRole.PENGURUS_MASJID, "/dashboard/approvals")).toBe(false);
    expect(canAccessRoute(UserRole.PENGURUS_MASJID, "/dashboard/users")).toBe(false);
    expect(canAccessRoute(UserRole.PENGURUS_MASJID, "/dashboard/master-data")).toBe(false);

    expect(canAccessRoute(UserRole.ADMIN_LTMNU, "/dashboard/verifications")).toBe(true);
    expect(canAccessRoute(UserRole.ADMIN_LTMNU, "/dashboard/master-data")).toBe(false);
    expect(canAccessRoute(UserRole.ADMIN_LTMNU, "/dashboard/mosques/123")).toBe(true);
    expect(canAccessRoute(UserRole.ADMIN_LTMNU, "/dashboard/approvals")).toBe(false);

    expect(canAccessRoute(UserRole.SUPER_ADMIN, "/dashboard/approvals")).toBe(true);
    expect(canAccessRoute(UserRole.SUPER_ADMIN, "/dashboard/publications")).toBe(true);
    expect(canAccessRoute(UserRole.SUPER_ADMIN, "/dashboard/master-data")).toBe(true);
    expect(canAccessRoute(UserRole.SUPER_ADMIN, "/unknown")).toBe(false);
  });

  it("filters sidebar groups and items by role permissions and mosque assignment", () => {
    const pengurusGroups = getSidebarMenu(UserRole.PENGURUS_MASJID, true);
    const pengurusLabels = pengurusGroups.flatMap((g) => g.items.map((i) => i.label));
    expect(pengurusLabels).toContain("Profil Masjid");
    expect(pengurusLabels).toContain("Data Fasilitas");
    expect(pengurusLabels).not.toContain("Persetujuan Verifikasi");
    expect(pengurusLabels).not.toContain("Verifikasi Pendaftaran");

    const adminGroups = getSidebarMenu(UserRole.ADMIN_LTMNU, false);
    const adminLabels = adminGroups.flatMap((g) => g.items.map((i) => i.label));
    expect(adminLabels).toContain("Verifikasi Pendaftaran");
    expect(adminLabels).toContain("Laporan dan Statistik");
    expect(adminLabels).not.toContain("Master Data");
    expect(adminLabels).not.toContain("Persetujuan Verifikasi");

    const superGroups = getSidebarMenu(UserRole.SUPER_ADMIN, false);
    const superLabels = superGroups.flatMap((g) => g.items.map((i) => i.label));
    expect(superLabels).toContain("Persetujuan Verifikasi");
    expect(superLabels).toContain("Laporan dan Statistik");
    expect(superLabels).toContain("Kelola Pengguna");
    expect(superLabels).toContain("Master Data");
  });
});
