import { describe, expect, it } from "vitest";
import { MosqueEntity, type MosqueProps } from "@/modules/mosques/domain/entities/MosqueEntity";

function makeBaseProps(overrides: Partial<MosqueProps> = {}): MosqueProps {
  return {
    ltmnuCode: "LTMNU-367101-A1B2",
    name: "Masjid Agung Al-Ittihad",
    popularName: null,
    type: "MASJID",
    foundedYear: 1960,
    simasRegistered: true,
    simasNumber: "01.4.13.71.01.000001",
    shortDescription: null,
    districtCode: "367101",
    districtName: "Tangerang",
    subDistrictCode: "3671011001",
    subDistrictName: "Sukasari",
    fullAddress: "Jl. Kisamaun No. 1",
    postalCode: "15118",
    googleMapsUrl: "https://maps.google.com/?q=-6.178,106.631",
    latitude: -6.178,
    longitude: 106.631,
    phone: "081234567890",
    email: null,
    founders: null,
    history: null,
    landStatus: "Wakaf Bersertifikat",
    landAreaSqm: 2000,
    buildingStatus: "Permanen",
    aiwCertificateNumber: null,
    keNuanIdentity: "Masjid NU Struktural",
    fiqhMadzhab: "Mazhab Syafi'i",
    aqidahGuideline: "Asy'ariyah",
    tasawufReference: "Imam Al-Ghazali",
    strukturNu: ["MWCNU"],
    amaliahAswaja: ["QUNUT_SUBUH"],
    tradisiKegiatan: ["MAULID_NABI"],
    typology: "Masjid Agung",
    capacity: 1500,
    karakteristikLingkungan: ["PERKOTAAN_PADAT"],
    fungsiUtama: ["IBADAH_HARIAN_JUMAT"],
    documents: [],
    socialMedia: [],
    completionPercentage: 85,
    dataCompletionStatus: "LENGKAP",
    verificationStatus: "DRAFT",
    publicationStatus: "BELUM_DIAJUKAN",
    version: 1,
    submittedAt: null,
    verifiedAt: null,
    ...overrides,
  };
}

describe("MosqueEntity", () => {
  it("increments version and recalculates completion across steps 1, 2, 3, and 5", () => {
    // Arrange
    const entity = MosqueEntity.reconstitute(
      "mosque-1",
      makeBaseProps({
        verificationStatus: "BELUM_MENGISI",
        keNuanIdentity: null,
        typology: null,
      }),
    );

    // Act
    const after1 = entity.applyStep1({
      step: 1,
      name: "Masjid Agung Al-Ittihad Kota Tangerang",
      type: "MASJID",
      simasRegistered: false,
      districtCode: "367101",
      subDistrictCode: "3671011001",
      fullAddress: "Jl. Kisamaun No. 1",
      phone: "081234567890",
    });
    const after2 = after1.applyStep2({
      step: 2,
      keNuanIdentity: "Masjid NU Struktural",
      strukturNu: ["MWCNU"],
      amaliahAswaja: ["QUNUT_SUBUH", "TAHLILAN"],
      tradisiKegiatan: ["MAULID_NABI"],
    });
    const after3 = after2.applyStep3({
      step: 3,
      typology: "Masjid Agung",
      capacity: 2000,
      karakteristikLingkungan: ["PERKOTAAN_PADAT"],
      fungsiUtama: ["IBADAH_HARIAN_JUMAT"],
    });
    const after5 = after3.applyStep5({
      step: 5,
      socialMedia: [{ platform: "instagram", handleOrUrl: "@alittihad.tng" }],
    });

    // Assert
    expect(after5.ltmnuCode).toBe("LTMNU-367101-A1B2");
    expect(after5.name).toBe("Masjid Agung Al-Ittihad Kota Tangerang");
    expect(after5.dataCompletionStatus).toBe("DRAFT");
    expect(after5.version).toBe(5);
    expect(after5.verificationStatus).toBe("DRAFT");
    expect(after5.completionPercentage).toBeGreaterThan(50);
    expect(after5.toSnapshot().simasNumber).toBeNull();
  });

  it("rejects submission when required basic fields are missing", () => {
    // Arrange
    const incomplete = MosqueEntity.reconstitute(
      "m-inc",
      makeBaseProps({
        name: " ",
        fullAddress: " ",
        phone: null,
        keNuanIdentity: null,
        typology: null,
      }),
    );

    // Act
    const res = incomplete.canSubmitForVerification();

    // Assert
    expect(res.ok).toBe(false);
  });

  it("blocks verification submission when status is TERVERIFIKASI or DALAM_PEMERIKSAAN", () => {
    // Arrange
    const verified = MosqueEntity.reconstitute(
      "m-1",
      makeBaseProps({ verificationStatus: "TERVERIFIKASI" }),
    );
    const inReview = MosqueEntity.reconstitute(
      "m-2",
      makeBaseProps({ verificationStatus: "DALAM_PEMERIKSAAN" }),
    );
    const readyDraft = MosqueEntity.reconstitute(
      "m-3",
      makeBaseProps({ verificationStatus: "DRAFT" }),
    );

    // Act & Assert
    expect(verified.canSubmitForVerification().ok).toBe(false);
    expect(inReview.canSubmitForVerification().ok).toBe(false);
    expect(readyDraft.canSubmitForVerification().ok).toBe(true);
  });

  it("transitions BELUM_MENGISI to DRAFT across steps 2, 3, 5 and computes LENGKAP when docs present", () => {
    // Arrange
    const baseDoc = {
      id: "d-1",
      mosqueId: "m-1",
      fileName: "foto.jpg",
      mimeType: "image/jpeg",
      sizeBytes: 1024,
      createdAt: new Date(),
    };
    const e2 = MosqueEntity.reconstitute(
      "m-2",
      makeBaseProps({
        verificationStatus: "BELUM_MENGISI",
        documents: [
          { ...baseDoc, category: "FOTO_UTAMA" },
          { ...baseDoc, id: "d-2", category: "LOGO_MASJID" },
        ],
      }),
    ).applyStep2({
      step: 2,
      keNuanIdentity: "Masjid NU Struktural",
      strukturNu: ["MWCNU"],
      amaliahAswaja: ["QUNUT_SUBUH"],
      tradisiKegiatan: [],
    });

    const e3 = MosqueEntity.reconstitute(
      "m-3",
      makeBaseProps({ verificationStatus: "BELUM_MENGISI" }),
    ).applyStep3({
      step: 3,
      typology: "Masjid Jami'",
      capacity: 400,
      karakteristikLingkungan: ["PERKOTAAN_PADAT"],
      fungsiUtama: [],
    });

    const e5 = MosqueEntity.reconstitute(
      "m-5",
      makeBaseProps({ verificationStatus: "BELUM_MENGISI" }),
    ).applyStep5({
      step: 5,
      socialMedia: [{ platform: "website", handleOrUrl: "https://masjid.or.id" }],
    });

    const e1Simas = MosqueEntity.reconstitute(
      "m-1",
      makeBaseProps({ verificationStatus: "DRAFT" }),
    ).applyStep1({
      step: 1,
      name: "Masjid Al-Ittihad",
      popularName: "Al-Ittihad",
      type: "MASJID",
      foundedYear: 1970,
      simasRegistered: true,
      simasNumber: "01.4.13.71.01.000001",
      shortDescription: "Masjid Agung",
      districtCode: "367101",
      subDistrictCode: "3671011001",
      fullAddress: "Jl. Kisamaun",
      postalCode: "15118",
      googleMapsUrl: "https://maps.google.com",
      latitude: -6.178,
      longitude: 106.631,
      phone: "081234567890",
      email: "info@masjid.or.id",
      founders: "Kyai",
      history: "Sejarah",
      landStatus: "Wakaf",
      landAreaSqm: 1200,
      buildingStatus: "Permanen",
      aiwCertificateNumber: "AIW-01",
    });

    // Assert
    expect(e2.verificationStatus).toBe("DRAFT");
    expect(e2.dataCompletionStatus).toBe("LENGKAP");
    expect(e3.verificationStatus).toBe("DRAFT");
    expect(e5.verificationStatus).toBe("DRAFT");
    expect(e1Simas.toSnapshot().simasNumber).toBe("01.4.13.71.01.000001");
  });

  it("resets TERVERIFIKASI to DRAFT and increments version when edited via steps 1, 2, 3, or 5", () => {
    const verifiedBase = MosqueEntity.reconstitute(
      "m-ver",
      makeBaseProps({ verificationStatus: "TERVERIFIKASI", version: 3 }),
    );

    const rev1 = verifiedBase.applyStep1({
      step: 1,
      name: "Masjid Agung Al-Ittihad Revisi",
      type: "MASJID",
      simasRegistered: true,
      simasNumber: "01.4.13.71.01.000001",
      districtCode: "367101",
      subDistrictCode: "3671011001",
      fullAddress: "Jl. Kisamaun No. 1",
      phone: "081234567890",
    });
    const rev2 = verifiedBase.applyStep2({
      step: 2,
      keNuanIdentity: "Masjid NU Struktural",
      strukturNu: ["MWCNU"],
      amaliahAswaja: ["QUNUT_SUBUH"],
      tradisiKegiatan: ["MAULID_NABI"],
    });
    const rev3 = verifiedBase.applyStep3({
      step: 3,
      typology: "Masjid Agung",
      capacity: 1800,
      karakteristikLingkungan: ["PERKOTAAN_PADAT"],
      fungsiUtama: ["IBADAH_HARIAN_JUMAT"],
    });
    const rev5 = verifiedBase.applyStep5({
      step: 5,
      socialMedia: [{ platform: "instagram", handleOrUrl: "@alittihad.rev" }],
    });

    for (const revised of [rev1, rev2, rev3, rev5]) {
      expect(revised.verificationStatus).toBe("DRAFT");
      expect(revised.version).toBe(4);
      expect(revised.canSubmitForVerification().ok).toBe(true);
    }
  });
});
