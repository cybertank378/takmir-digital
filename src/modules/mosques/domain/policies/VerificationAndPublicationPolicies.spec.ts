import { describe, expect, it } from "vitest";
import { computeVersionDiff } from "@/modules/mosques/domain/policies/MosqueVersionDiffCalculator";
import {
  canDecidePublication,
  canRequestPublication,
} from "@/modules/mosques/domain/policies/PublicationPolicy";
import {
  canStartReview,
  canSubmitAdminRecommendation,
  canSuperAdminDecideVerification,
} from "@/modules/mosques/domain/policies/VerificationStateMachine";

describe("VerificationStateMachine, PublicationPolicy & VersionDiff", () => {
  it("enforces valid VerificationStateMachine transitions and rejects illegal transitions", () => {
    expect(canStartReview("DIAJUKAN").ok).toBe(true);
    expect(canStartReview("PERLU_REVISI").ok).toBe(true);
    expect(canStartReview("DRAFT").ok).toBe(false);
    expect(canStartReview("TERVERIFIKASI").ok).toBe(false);

    expect(
      canSubmitAdminRecommendation("DALAM_PEMERIKSAAN", "DIREKOMENDASIKAN", "Lengkap").ok,
    ).toBe(true);
    expect(canSubmitAdminRecommendation("DALAM_PEMERIKSAAN", "PERLU_REVISI", "").ok).toBe(false);
    expect(canSubmitAdminRecommendation("DIAJUKAN", "DIREKOMENDASIKAN", "Lengkap").ok).toBe(false);

    // Reject direct DRAFT -> TERVERIFIKASI
    expect(canSuperAdminDecideVerification("DRAFT", "TERVERIFIKASI", "OK").ok).toBe(false);
    expect(canSuperAdminDecideVerification("DIREKOMENDASIKAN", "TERVERIFIKASI", "").ok).toBe(true);
    expect(canSuperAdminDecideVerification("DIREKOMENDASIKAN", "PERLU_REVISI", "").ok).toBe(false);
    expect(canSuperAdminDecideVerification("DIREKOMENDASIKAN", "DITOLAK", "Data fiktif").ok).toBe(
      true,
    );
  });

  it("enforces PublicationPolicy requiring TERVERIFIKASI and mandatory notes", () => {
    expect(canDecidePublication("DIREKOMENDASIKAN", "DISETUJUI", "Siap").ok).toBe(false);
    expect(canDecidePublication("TERVERIFIKASI", "DISETUJUI", " ").ok).toBe(false);
    expect(canDecidePublication("TERVERIFIKASI", "DISETUJUI", "Layak tayang").ok).toBe(true);

    expect(canRequestPublication("DRAFT", "BELUM_DIAJUKAN").ok).toBe(false);
    expect(canRequestPublication("TERVERIFIKASI", "DISETUJUI").ok).toBe(false);
    expect(canRequestPublication("TERVERIFIKASI", "MENUNGGU_PERSETUJUAN").ok).toBe(false);
    expect(canRequestPublication("TERVERIFIKASI", "BELUM_DIAJUKAN").ok).toBe(true);
    expect(canRequestPublication("TERVERIFIKASI", "DITOLAK").ok).toBe(true);
  });

  it("computes field-level diffs between oldData and newData excluding version", () => {
    const diff = computeVersionDiff(
      { name: "Masjid Lama", capacity: 300, removedField: "old", version: 1 },
      { name: "Masjid Baru", capacity: 300, addedField: "new", version: 2 },
    );

    expect(diff).toEqual([
      { field: "name", oldValue: "Masjid Lama", newValue: "Masjid Baru" },
      { field: "removedField", oldValue: "old", newValue: null },
      { field: "addedField", oldValue: null, newValue: "new" },
    ]);
  });
});
