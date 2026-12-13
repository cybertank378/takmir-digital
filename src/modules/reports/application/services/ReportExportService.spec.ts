import { describe, expect, it } from "vitest";
import { ReportExportService } from "@/modules/reports/application/services/ReportExportService";
import type { ReportMosqueRecord } from "@/modules/reports/infrastructure/repo/PrismaReportExportRepository";

function createMockMosque(overrides: Partial<ReportMosqueRecord> = {}): ReportMosqueRecord {
  const now = new Date("2026-12-13T10:00:00Z");
  return {
    id: "mosque-1",
    ltmnuCode: "LTMNU-MA-T2 367106100700001",
    name: "Masjid Jami Al Fattah",
    popularName: "Al Fattah Ciledug",
    type: "MASJID",
    foundedYear: 1985,
    simasRegistered: true,
    simasNumber: "01.4.12.05.06.000029",
    shortDescription: "Masjid Jami berkarakter ASWAJA",
    districtCode: "367106",
    subDistrictCode: "3671061007",
    fullAddress: "Jl. Hos. Cokroaminoto No. 4 RT 001/004",
    postalCode: "15151",
    googleMapsUrl: "https://maps.google.com/?q=-6.2297,106.7123",
    latitude: -6.2297,
    longitude: 106.7123,
    phone: "085218698609",
    email: "alfattah@masjid.or.id",
    founders: "KH. Abdul Ghofur",
    history: "Berdiri tahun 1985",
    landStatus: "Wakaf",
    landAreaSqm: 1200,
    buildingStatus: "Permanen",
    aiwCertificateNumber: "AIW-123/1985",
    keNuanIdentity: "Nahdlatul Ulama (ASWAJA)",
    fiqhMadzhab: "Syafi'i",
    aqidahGuideline: "Asy'ariyah & Maturidiyah",
    tasawufReference: "Al-Ghazali & Al-Junaid",
    typology: "Masjid Jami",
    capacity: 800,
    completionPercentage: 100,
    dataCompletionStatus: "LENGKAP",
    verificationStatus: "TERVERIFIKASI",
    publicationStatus: "DISETUJUI",
    version: 6,
    submittedAt: now,
    verifiedAt: now,
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
    district: { code: "367106", name: "Ciledug" },
    subDistrict: { code: "3671061007", name: "Sudimara Timur" },
    users: [
      {
        name: "Yayasan Masjid Jami Al Fattah",
        email: "yayasan@alfattah.or.id",
        phone: "085218698609",
      },
    ],
    keNuanItems: [{ category: "AMALIYAH", name: "Tahlilan & Yasinan" }],
    characteristics: [{ category: "KARAKTERISTIK", name: "Ramah Anak & Lansia" }],
    takmirs: [
      {
        id: "takmir-1",
        fullName: "H. Ahmad Fauzi",
        gender: "Laki-laki",
        birthPlace: "Tangerang",
        birthDate: new Date("1980-05-12T00:00:00Z"),
        lastEducation: "S1",
        pesantrenEducation: true,
        pesantrenName: "PP Al-Falah",
        phone: "081234567890",
        address: "Jl. Ciledug Raya No. 10",
        positions: [
          {
            primaryRole: "Ketua Takmir",
            bidang: ["Idarah", "Imarah"],
            additionalTasks: "Koordinator Kajian Aswaja",
            servicePeriod: "2024-2029",
            isActive: true,
            competencies: ["Manajemen Masjid", "Khatib"],
          },
        ],
        nuAmanahs: [
          {
            orgType: "LEMBAGA",
            orgName: "LTMNU",
            orgLevel: "PCNU",
            position: "Wakil Ketua",
            servicePeriod: "2023-2028",
          },
        ],
      },
    ],
    facilities: [
      {
        id: "fac-1",
        category: "Ibadah Utama",
        name: "AC Split Ruang Utama",
        unit: "Unit",
        qty: 4,
        condition: "Baik",
        notes: "Servis berkala",
      },
      {
        id: "fac-2",
        category: "Sanitasi & Wudhu",
        name: "Kran Wudhu Pria",
        unit: "Titik",
        qty: 10,
        condition: "Baik",
        notes: null,
      },
    ],
    activityAssessments: [
      { sectionCode: "A", questionCode: "A1", answer: true, notes: "SK aktif" },
      { sectionCode: "B", questionCode: "B1", answer: true, notes: null },
      { sectionCode: "B", questionCode: "B2", answer: false, notes: "Dalam rencana" },
    ],
    documents: [{ id: "doc-1" }, { id: "doc-2" }],
    socialMediaAccounts: [{ id: "soc-1", platform: "Instagram", handleOrUrl: "@masjidalfattah" }],
    brandingRequests: [
      {
        type: "QR_CODE_LTMNU",
        status: "SELESAI",
        createdAt: now,
      },
    ],
    papanisasiRequests: [
      {
        status: "DISETUJUI",
        submittedAt: now,
      },
    ],
    ...overrides,
  };
}

describe("ReportExportService", () => {
  const service = new ReportExportService();

  it("builds official report payload with full mosque, takmir, facility, activity, and district data", () => {
    const records: ReportMosqueRecord[] = [
      createMockMosque(),
      createMockMosque({
        id: "mosque-2",
        ltmnuCode: "LTMNU-MU-T3 367112100300002",
        name: "Musholla Nurul Huda",
        type: "MUSHOLLA",
        districtCode: "367112",
        district: { code: "367112", name: "Karawaci" },
        subDistrict: { code: "3671121003", name: "Bugel" },
        verificationStatus: "DIAJUKAN",
        publicationStatus: "BELUM_DIAJUKAN",
        completionPercentage: 70,
        takmirs: [],
        facilities: [],
        activityAssessments: [],
        documents: [],
        brandingRequests: [],
        papanisasiRequests: [],
      }),
    ];

    const payload = service.buildComprehensivePayload(records, {
      generatedByName: "Admin LTMNU Dev",
      generatedByRole: "ADMIN_LTMNU",
      now: new Date("2026-12-13T12:00:00Z"),
    });

    expect(payload.documentNumber).toMatch(/^LTMNU-TNG\/LAP\/\d{8}-\d{4}$/);
    expect(payload.executive.totalMosques).toBe(2);
    expect(payload.executive.totalActiveTakmirs).toBe(1);
    expect(payload.executive.totalFacilities).toBe(2);
    expect(payload.executive.totalFacilityUnits).toBe(14);
    expect(payload.executive.totalActivitiesAnswered).toBe(3);
    expect(payload.executive.totalActivitiesActive).toBe(2);
    expect(payload.facilities).toHaveLength(2);
    expect(payload.facilities[0]?.name).toBe("AC Split Ruang Utama");
    expect(payload.activities).toHaveLength(3);
    expect(payload.activities[0]?.sectionTitle).toContain("Bidang A");
    expect(payload.activities[0]?.answerLabel).toBe("Ya");
    expect(payload.takmirs[0]?.nuAmanahSummary).toContain("Wakil Ketua LTMNU");
  });

  it("generates an official 7-worksheet Excel SpreadsheetML workbook for complete reports", () => {
    const payload = service.buildComprehensivePayload([createMockMosque()], {
      generatedByName: "Super Admin",
      generatedByRole: "SUPER_ADMIN",
    });

    const xml = service.generateExcelXml(payload, "complete");

    expect(xml).toContain('<?mso-application progid="Excel.Sheet"?>');
    expect(xml).toContain("LEMBAGA TAKMIR MASJID NAHDLATUL ULAMA (LTMNU)");
    expect(xml).toContain('ss:Name="Ringkasan Eksekutif"');
    expect(xml).toContain('ss:Name="Data Lengkap Masjid"');
    expect(xml).toContain('ss:Name="Data Pengurus Takmir"');
    expect(xml).toContain('ss:Name="Data Fasilitas Masjid"');
    expect(xml).toContain('ss:Name="Data Kegiatan Masjid"');
    expect(xml).toContain('ss:Name="Rekap per Kecamatan"');
    expect(xml).toContain('ss:Name="Rekap Status &amp; Layanan"');
    expect(xml).toContain("AC Split Ruang Utama");
    expect(xml).toContain("Bidang A — Kelembagaan dan Ekonomi Masjid");
  });

  it("generates role-tailored unified single documents for PENGURUS_MASJID, ADMIN_LTMNU, and SUPER_ADMIN", () => {
    const pengurusPayload = service.buildComprehensivePayload([createMockMosque()], {
      generatedByName: "Takmir Al Fattah",
      generatedByRole: "PENGURUS_MASJID",
      reportScope: "PENGURUS_MASJID",
    });
    const adminPayload = service.buildComprehensivePayload([createMockMosque()], {
      generatedByName: "Admin LTMNU",
      generatedByRole: "ADMIN_LTMNU",
      reportScope: "ADMIN_LTMNU",
    });
    const superAdminPayload = service.buildComprehensivePayload([createMockMosque()], {
      generatedByName: "Super Admin",
      generatedByRole: "SUPER_ADMIN",
      reportScope: "SUPER_ADMIN",
    });

    const pengurusExcel = service.generateExcelXml(pengurusPayload, "complete");
    const adminExcel = service.generateExcelXml(adminPayload, "complete");
    const superAdminExcel = service.generateExcelXml(superAdminPayload, "complete");

    // PENGURUS_MASJID: 5 sheets, no regional recap, no account columns
    expect(pengurusExcel).toContain('ss:Name="Ringkasan Masjid"');
    expect(pengurusExcel).toContain('ss:Name="Data Lengkap Masjid"');
    expect(pengurusExcel).toContain('ss:Name="Data Pengurus Takmir"');
    expect(pengurusExcel).toContain('ss:Name="Data Fasilitas Masjid"');
    expect(pengurusExcel).toContain('ss:Name="Data Kegiatan Masjid"');
    expect(pengurusExcel).not.toContain('ss:Name="Rekap per Kecamatan"');
    expect(pengurusExcel).not.toContain("Akun Pengurus");

    // ADMIN_LTMNU: 7 sheets, regional recap included, no account login columns
    expect(adminExcel).toContain('ss:Name="Ringkasan Eksekutif"');
    expect(adminExcel).toContain('ss:Name="Rekap per Kecamatan"');
    expect(adminExcel).toContain('ss:Name="Rekap Status &amp; Layanan"');
    expect(adminExcel).not.toContain("Email Pengurus");

    // SUPER_ADMIN: 7 sheets, full executive + account login columns
    expect(superAdminExcel).toContain('ss:Name="Ringkasan Eksekutif"');
    expect(superAdminExcel).toContain('ss:Name="Rekap per Kecamatan"');
    expect(superAdminExcel).toContain("Email Pengurus");
    expect(superAdminExcel).toContain("yayasan@alfattah.or.id");

    // Unified single CSV document contains all chapters in one file
    const unifiedCsv = service.generateUnifiedCsv(pengurusPayload);
    expect(unifiedCsv.startsWith("\uFEFF")).toBe(true);
    expect(unifiedCsv).toContain("=== BAGIAN I: RINGKASAN PROFIL & STATUS MASJID ===");
    expect(unifiedCsv).toContain("=== BAGIAN II: DATA LENGKAP MASJID & MUSHOLLA ===");
    expect(unifiedCsv).toContain("=== BAGIAN III: DATA PENGURUS / TAKMIR MASJID & AMANAH NU ===");
    expect(unifiedCsv).toContain("=== BAGIAN IV: DATA INVENTARIS FASILITAS MASJID ===");
    expect(unifiedCsv).toContain("=== BAGIAN V: DATA KEGIATAN & ASESMEN 7 BIDANG MASJID ===");
    expect(unifiedCsv).not.toContain("=== BAGIAN VI: REKAPITULASI DATA PER KECAMATAN ===");
  });
});
