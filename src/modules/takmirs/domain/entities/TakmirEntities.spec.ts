import { describe, expect, it } from "vitest";
import { TakmirEntity } from "@/modules/takmirs/domain/entities/TakmirEntity";
import { validateTakmirNuAmanahInput } from "@/modules/takmirs/domain/entities/TakmirNuAmanahEntity";

describe("Takmir Domain Entities & Invariants", () => {
  it("clears pesantrenName when pesantrenEducation is false and rejects missing required fields", () => {
    // Arrange & Act
    const invalid = TakmirEntity.validateInput({
      mosqueId: "mosque-1",
      fullName: " ",
      phone: " ",
      pesantrenEducation: false,
      pesantrenName: "Pondok Tebuireng",
      primaryRole: " ",
      bidang: [],
      isActive: true,
      competencies: [],
    });

    const cleared = TakmirEntity.validateInput({
      mosqueId: "mosque-1",
      fullName: "H. Ahmad",
      phone: "081234567890",
      pesantrenEducation: false,
      pesantrenName: "Pondok Tebuireng",
      primaryRole: "Ketua DKM",
      bidang: ["Idarah"],
      isActive: true,
      competencies: [],
    });

    // Assert
    expect(invalid.ok).toBe(false);
    expect(cleared.ok).toBe(true);
    if (cleared.ok) {
      expect(cleared.value.pesantrenName).toBeNull();
    }
  });

  it("toggles active status and soft-deletes TakmirEntity", () => {
    // Arrange
    const now = new Date("2026-12-06T10:00:00Z");
    const entity = TakmirEntity.reconstitute("t-1", {
      mosqueId: "mosque-1",
      fullName: "H. Ahmad",
      gender: "Laki-laki",
      birthPlace: "Tangerang",
      birthDate: null,
      lastEducation: "S1",
      pesantrenEducation: true,
      pesantrenName: "Lirboyo",
      phone: "081234567890",
      address: null,
      deletedAt: null,
      position: {
        id: "pos-1",
        takmirId: "t-1",
        mosqueId: "mosque-1",
        primaryRole: "Ketua DKM",
        bidang: ["Idarah"],
        additionalTasks: null,
        servicePeriod: "2026-2031",
        isActive: true,
        competencies: [],
      },
      createdAt: now,
      updatedAt: now,
    });

    // Act
    const toggled = entity.toggleActiveStatus(now);
    const deleted = toggled.softDelete(now);

    // Assert
    expect(toggled.isActive).toBe(false);
    expect(deleted.deletedAt).toEqual(now);
    expect(deleted.toDTO().pesantrenName).toBe("Lirboyo");
  });

  it("rejects Ranting level for BANOM and LEMBAGA, and allows it for NU", () => {
    // Act
    const banomRanting = validateTakmirNuAmanahInput({
      mosqueId: "mosque-1",
      takmirId: "t-1",
      orgType: "BANOM",
      orgName: "GP Ansor",
      orgLevel: "Ranting",
      position: "Ketua",
    });

    const nuRanting = validateTakmirNuAmanahInput({
      mosqueId: "mosque-1",
      takmirId: "t-1",
      orgType: "NU",
      orgName: "PRNU",
      orgLevel: "Ranting",
      position: "Rois Syuriyah",
    });

    const emptyAmanah = validateTakmirNuAmanahInput({
      mosqueId: "mosque-1",
      takmirId: "t-1",
      orgType: "NU",
      orgName: " ",
      orgLevel: " ",
      position: " ",
    });

    // Assert
    expect(banomRanting.ok).toBe(false);
    expect(nuRanting.ok).toBe(true);
    expect(emptyAmanah.ok).toBe(false);
  });
});
