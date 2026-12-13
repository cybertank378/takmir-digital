import {
  ACTIVITY_QUESTIONS,
  ACTIVITY_SECTIONS,
} from "@/modules/activities/domain/constants/activityCatalog";
import {
  LTMNU_TIER_LABELS,
  parseLtmnuRegistrationTier,
} from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";
import type {
  ActivityReportRow,
  ComprehensiveReportPayload,
  DetailedMosqueReportRow,
  DistrictComprehensiveRow,
  ExecutiveSummaryMetrics,
  FacilityReportRow,
  ReportExportFilter,
  ReportExportType,
  ReportScope,
  StatusDistributionRow,
  TakmirReportRow,
} from "@/modules/reports/domain/types/ReportExportTypes";
import type { ReportMosqueRecord } from "@/modules/reports/infrastructure/repo/PrismaReportExportRepository";

const PENDING_VERIFICATION_STATUSES = new Set<string>([
  "DIAJUKAN",
  "DALAM_PEMERIKSAAN",
  "DIREKOMENDASIKAN",
]);

const VERIFICATION_STATUS_LABELS: Readonly<Record<string, string>> = {
  BELUM_MENGISI: "Belum Mengisi",
  DRAFT: "Draf",
  DIAJUKAN: "Menunggu Verifikasi",
  DALAM_PEMERIKSAAN: "Dalam Pemeriksaan",
  DIREKOMENDASIKAN: "Direkomendasikan",
  TERVERIFIKASI: "Terverifikasi",
  PERLU_REVISI: "Perlu Perbaikan",
  DITOLAK: "Ditolak",
};

const PUBLICATION_STATUS_LABELS: Readonly<Record<string, string>> = {
  BELUM_DIAJUKAN: "Belum Diajukan",
  MENUNGGU_PERSETUJUAN: "Menunggu Persetujuan",
  DISETUJUI: "Terpublikasi (Disetujui)",
  REVISI: "Perlu Revisi",
  DITOLAK: "Ditolak",
};

const BRANDING_TYPE_LABELS: Readonly<Record<string, string>> = {
  PUBLIKASI_PORTAL: "Publikasi Portal",
  QR_CODE_LTMNU: "Publikasi & Stiker QR LTMNU",
  PLANG_PAPANISASI: "Publikasi, QR & Papanisasi",
};

const BRANDING_STATUS_LABELS: Readonly<Record<string, string>> = {
  DIAJUKAN: "Diajukan",
  DIPROSES: "Diproses",
  SELESAI: "Selesai",
  DITOLAK: "Ditolak",
};

const PAPANISASI_STATUS_LABELS: Readonly<Record<string, string>> = {
  MENUNGGU_PERSETUJUAN: "Menunggu Persetujuan",
  DISETUJUI: "Disetujui",
  REVISI: "Perlu Revisi",
  DITOLAK: "Ditolak",
};

const ROLE_LABELS: Readonly<Record<string, string>> = {
  SUPER_ADMIN: "Super Admin LTMNU",
  ADMIN_LTMNU: "Admin LTMNU Kota Tangerang",
  PENGURUS_MASJID: "Pengurus Masjid",
};

const ACTIVITY_SECTION_MAP = new Map<string, string>(
  ACTIVITY_SECTIONS.map((s) => [s.code, s.title]),
);

const ACTIVITY_QUESTION_MAP = new Map<string, string>(
  ACTIVITY_QUESTIONS.map((q) => [q.questionCode, q.label]),
);

const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const DATETIME_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

function toPct(count: number, total: number): number {
  return total > 0 ? Math.round((count / total) * 100) : 0;
}

function formatDate(date: Date | null | undefined): string {
  if (!date) return "-";
  return DATE_FORMATTER.format(date);
}

function formatLabel(map: Readonly<Record<string, string>>, value: string): string {
  return map[value] ?? value;
}

function buildOfficialDocumentNumber(now: Date): string {
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, "0");
  const d = String(now.getUTCDate()).padStart(2, "0");
  const hh = String((now.getUTCHours() + 7) % 24).padStart(2, "0");
  const mm = String(now.getUTCMinutes()).padStart(2, "0");
  return `LTMNU-TNG/LAP/${y}${m}${d}-${hh}${mm}`;
}

function findChairman(takmirs: ReportMosqueRecord["takmirs"]): { name: string; phone: string } {
  const ketua = takmirs.find((t) =>
    t.positions.some((p) => p.isActive && p.primaryRole.toLowerCase().includes("ketua")),
  );
  if (ketua) {
    return { name: ketua.fullName, phone: ketua.phone || "-" };
  }
  const firstActive = takmirs.find((t) => t.positions.some((p) => p.isActive)) ?? takmirs[0];
  if (firstActive) {
    return { name: firstActive.fullName, phone: firstActive.phone || "-" };
  }
  return { name: "-", phone: "-" };
}

function escapeXml(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? "" : String(value);
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function escapeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? "" : String(value);
  if (raw.includes(",") || raw.includes('"') || raw.includes("\n") || raw.includes("\r")) {
    return `"${raw.replaceAll('"', '""')}"`;
  }
  return raw;
}

interface ExcelWorksheetDef {
  readonly name: string;
  readonly institutionHeader: string;
  readonly title: string;
  readonly subtitle: string;
  readonly headers: readonly string[];
  readonly columnWidths?: readonly number[];
  readonly rows: readonly (readonly (string | number | null | undefined)[])[];
}

function sanitizeSheetName(name: string): string {
  return name
    .replace(/[\\/?*[\]:]/g, " ")
    .trim()
    .slice(0, 31);
}

function renderExcelWorksheet(sheet: ExcelWorksheetDef): string {
  const colCount = Math.max(sheet.headers.length, 1);
  const columnsXml = (sheet.columnWidths ?? sheet.headers.map(() => 130))
    .map((width) => `<Column ss:AutoFitWidth="0" ss:Width="${width}"/>`)
    .join("");

  const headerCells = sheet.headers
    .map(
      (header) =>
        `<Cell ss:StyleID="Header"><Data ss:Type="String">${escapeXml(header)}</Data></Cell>`,
    )
    .join("");

  const bodyRows = sheet.rows
    .map((row, idx) => {
      const styleId = idx % 2 === 1 ? "RowAlt" : "Row";
      const cells = row
        .map((cell) => {
          if (typeof cell === "number" && Number.isFinite(cell)) {
            return `<Cell ss:StyleID="${styleId}Num"><Data ss:Type="Number">${cell}</Data></Cell>`;
          }
          return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${escapeXml(cell ?? "-")}</Data></Cell>`;
        })
        .join("");
      return `<Row ss:Height="20">${cells}</Row>`;
    })
    .join("");

  return `
  <Worksheet ss:Name="${escapeXml(sanitizeSheetName(sheet.name))}">
    <Table>
      ${columnsXml}
      <Row ss:Height="20">
        <Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="Institution"><Data ss:Type="String">${escapeXml(sheet.institutionHeader)}</Data></Cell>
      </Row>
      <Row ss:Height="26">
        <Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="Title"><Data ss:Type="String">${escapeXml(sheet.title)}</Data></Cell>
      </Row>
      <Row ss:Height="19">
        <Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="Subtitle"><Data ss:Type="String">${escapeXml(sheet.subtitle)}</Data></Cell>
      </Row>
      <Row ss:Height="8"/>
      <Row ss:Height="24">${headerCells}</Row>
      ${bodyRows}
    </Table>
  </Worksheet>`;
}

export class ReportExportService {
  buildComprehensivePayload(
    records: readonly ReportMosqueRecord[],
    meta: {
      readonly generatedByName: string;
      readonly generatedByRole: string;
      readonly reportScope?: ReportScope;
      readonly filter?: ReportExportFilter;
      readonly now?: Date;
    },
  ): ComprehensiveReportPayload {
    const now = meta.now ?? new Date();
    const documentNumber = buildOfficialDocumentNumber(now);
    const reportScope: ReportScope =
      meta.reportScope ??
      (meta.generatedByRole === "SUPER_ADMIN"
        ? "SUPER_ADMIN"
        : meta.generatedByRole === "PENGURUS_MASJID"
          ? "PENGURUS_MASJID"
          : "ADMIN_LTMNU");
    const includeAccountColumns = reportScope === "SUPER_ADMIN";
    const includeRegionalRecap = reportScope !== "PENGURUS_MASJID";
    const detailedMosques: DetailedMosqueReportRow[] = [];
    const takmirRows: TakmirReportRow[] = [];
    const facilityRows: FacilityReportRow[] = [];
    const activityRows: ActivityReportRow[] = [];

    const districtMap = new Map<
      string,
      {
        districtCode: string;
        districtName: string;
        total: number;
        masjidCount: number;
        mushollaCount: number;
        verifiedCount: number;
        pendingCount: number;
        revisionCount: number;
        draftCount: number;
        rejectedCount: number;
        publishedCount: number;
        tier1Count: number;
        tier2Count: number;
        tier3Count: number;
        activeTakmirCount: number;
        facilityCount: number;
        activityYesCount: number;
        completionSum: number;
      }
    >();

    const verificationCounts = new Map<string, number>();
    const publicationCounts = new Map<string, number>();
    const brandingCounts = new Map<string, number>();
    const papanisasiCounts = new Map<string, number>();

    let masjidCount = 0;
    let mushollaCount = 0;
    let verifiedCount = 0;
    let pendingCount = 0;
    let revisionCount = 0;
    let draftCount = 0;
    let rejectedCount = 0;
    let publishedCount = 0;
    let nuAffiliatedCount = 0;
    let simasRegisteredCount = 0;
    let tier1Count = 0;
    let tier2Count = 0;
    let tier3Count = 0;
    let totalActiveTakmirs = 0;
    let totalFacilities = 0;
    let totalFacilityUnits = 0;
    let totalActivitiesAnswered = 0;
    let totalActivitiesActive = 0;
    let totalDocuments = 0;
    let totalCompletionSum = 0;

    for (const m of records) {
      const tier = parseLtmnuRegistrationTier(m.ltmnuCode) ?? "T1";
      const tierLabel = `${tier} — ${LTMNU_TIER_LABELS[tier]}`;
      const typeLabel = m.type === "MUSHOLLA" ? "Musholla" : "Masjid";
      const verificationStatusLabel = formatLabel(VERIFICATION_STATUS_LABELS, m.verificationStatus);
      const publicationStatusLabel = formatLabel(PUBLICATION_STATUS_LABELS, m.publicationStatus);

      const latestBranding = m.brandingRequests[0];
      const latestBrandingLabel = latestBranding
        ? `${formatLabel(BRANDING_TYPE_LABELS, latestBranding.type)} (${formatLabel(BRANDING_STATUS_LABELS, latestBranding.status)})`
        : "Belum Ada";

      const latestPapanisasi = m.papanisasiRequests[0];
      const latestPapanisasiLabel = latestPapanisasi
        ? formatLabel(PAPANISASI_STATUS_LABELS, latestPapanisasi.status)
        : "Belum Diajukan";

      const chairman = findChairman(m.takmirs);
      const managerAccount = m.users[0];
      const activeTakmirCount = m.takmirs.filter(
        (t) => t.positions.length === 0 || t.positions.some((p) => p.isActive),
      ).length;
      const facilityCount = m.facilities.length;
      const facilityTotalQty = m.facilities.reduce((sum, f) => sum + (f.qty ?? 0), 0);
      const activityAnsweredCount = m.activityAssessments.length;
      const activityYesCount = m.activityAssessments.filter((a) => a.answer).length;
      const documentCount = m.documents.length;
      const socialMediaCount = m.socialMediaAccounts.length;

      const keNuanAmaliyah =
        m.keNuanItems.length > 0 ? m.keNuanItems.map((i) => i.name).join(", ") : "-";
      const characteristicsSummary =
        m.characteristics.length > 0 ? m.characteristics.map((c) => c.name).join(", ") : "-";
      const socialMediaSummary =
        m.socialMediaAccounts.length > 0
          ? m.socialMediaAccounts.map((s) => `${s.platform}: ${s.handleOrUrl}`).join(" | ")
          : "-";

      detailedMosques.push({
        id: m.id,
        ltmnuCode: m.ltmnuCode,
        tier,
        tierLabel,
        name: m.name,
        popularName: m.popularName?.trim() || "-",
        type: m.type,
        typeLabel,
        foundedYear: m.foundedYear ?? null,
        simasRegistered: m.simasRegistered,
        simasNumber: m.simasNumber?.trim() || "-",
        shortDescription: m.shortDescription?.trim() || "-",
        districtCode: m.district.code,
        districtName: m.district.name,
        subDistrictName: m.subDistrict.name,
        fullAddress: m.fullAddress,
        postalCode: m.postalCode?.trim() || "-",
        googleMapsUrl: m.googleMapsUrl?.trim() || "-",
        latitude: m.latitude ?? null,
        longitude: m.longitude ?? null,
        phone: m.phone?.trim() || "-",
        email: m.email?.trim() || "-",
        founders: m.founders?.trim() || "-",
        landStatus: m.landStatus?.trim() || "-",
        landAreaSqm: m.landAreaSqm ?? null,
        buildingStatus: m.buildingStatus?.trim() || "-",
        aiwCertificateNumber: m.aiwCertificateNumber?.trim() || "-",
        keNuanIdentity: m.keNuanIdentity?.trim() || "-",
        keNuanAmaliyah,
        fiqhMadzhab: m.fiqhMadzhab?.trim() || "-",
        aqidahGuideline: m.aqidahGuideline?.trim() || "-",
        tasawufReference: m.tasawufReference?.trim() || "-",
        typology: m.typology?.trim() || "-",
        characteristicsSummary,
        capacity: m.capacity ?? null,
        socialMediaSummary,
        managerAccountName: managerAccount?.name?.trim() || "-",
        managerAccountEmail: managerAccount?.email?.trim() || "-",
        managerAccountPhone: managerAccount?.phone?.trim() || "-",
        chairmanName: chairman.name,
        chairmanPhone: chairman.phone,
        activeTakmirCount,
        facilityCount,
        facilityTotalQty,
        activityYesCount,
        activityAnsweredCount,
        documentCount,
        socialMediaCount,
        completionPercentage: m.completionPercentage,
        verificationStatus: m.verificationStatus,
        verificationStatusLabel,
        publicationStatus: m.publicationStatus,
        publicationStatusLabel,
        latestBrandingLabel,
        latestPapanisasiLabel,
        verifiedAt: formatDate(m.verifiedAt),
        publishedAt: formatDate(m.publishedAt),
        createdAt: formatDate(m.createdAt),
      });

      for (const t of m.takmirs) {
        const activePos = t.positions.find((p) => p.isActive) ?? t.positions[0];
        const birthPlace = t.birthPlace?.trim();
        const birthDate = t.birthDate ? formatDate(t.birthDate) : null;
        const birthInfo =
          birthPlace && birthDate
            ? `${birthPlace}, ${birthDate}`
            : (birthPlace ?? birthDate ?? "-");
        const nuAmanahSummary =
          t.nuAmanahs.length > 0
            ? t.nuAmanahs
                .map(
                  (a) =>
                    `${a.position} ${a.orgName} (${a.orgLevel}${a.servicePeriod ? ` ${a.servicePeriod}` : ""})`,
                )
                .join("; ")
            : "-";

        takmirRows.push({
          mosqueLtmnuCode: m.ltmnuCode,
          mosqueName: m.name,
          districtName: m.district.name,
          fullName: t.fullName,
          gender: t.gender?.trim() || "-",
          birthInfo,
          lastEducation: t.lastEducation?.trim() || "-",
          pesantrenEducation: t.pesantrenEducation ? "Ya" : "Tidak",
          pesantrenName: t.pesantrenName?.trim() || "-",
          phone: t.phone?.trim() || "-",
          address: t.address?.trim() || "-",
          primaryRole: activePos?.primaryRole ?? "-",
          bidang: activePos?.bidang?.length ? activePos.bidang.join(", ") : "-",
          additionalTasks: activePos?.additionalTasks?.trim() || "-",
          competencies: activePos?.competencies?.length ? activePos.competencies.join(", ") : "-",
          servicePeriod: activePos?.servicePeriod?.trim() || "-",
          nuAmanahSummary,
          isActive: activePos ? (activePos.isActive ? "Aktif" : "Nonaktif") : "Aktif",
        });
      }

      for (const f of m.facilities) {
        facilityRows.push({
          mosqueLtmnuCode: m.ltmnuCode,
          mosqueName: m.name,
          mosqueTypeLabel: typeLabel,
          districtName: m.district.name,
          subDistrictName: m.subDistrict.name,
          category: f.category,
          name: f.name,
          qty: f.qty ?? 0,
          unit: f.unit,
          condition: f.condition?.trim() || "Baik",
          notes: f.notes?.trim() || "-",
        });
      }

      for (const a of m.activityAssessments) {
        activityRows.push({
          mosqueLtmnuCode: m.ltmnuCode,
          mosqueName: m.name,
          districtName: m.district.name,
          sectionCode: a.sectionCode,
          sectionTitle: ACTIVITY_SECTION_MAP.get(a.sectionCode) ?? `Bidang ${a.sectionCode}`,
          questionCode: a.questionCode,
          questionLabel: ACTIVITY_QUESTION_MAP.get(a.questionCode) ?? a.questionCode,
          answerLabel: a.answer ? "Ya" : "Tidak",
          notes: a.notes?.trim() || "-",
        });
      }

      if (m.type === "MASJID") masjidCount += 1;
      else if (m.type === "MUSHOLLA") mushollaCount += 1;

      if (m.verificationStatus === "TERVERIFIKASI") verifiedCount += 1;
      else if (PENDING_VERIFICATION_STATUSES.has(m.verificationStatus)) pendingCount += 1;
      else if (m.verificationStatus === "PERLU_REVISI") revisionCount += 1;
      else if (m.verificationStatus === "DITOLAK") rejectedCount += 1;
      else draftCount += 1;

      if (m.publicationStatus === "DISETUJUI") publishedCount += 1;
      if (m.keNuanIdentity?.trim()) nuAffiliatedCount += 1;
      if (m.simasRegistered) simasRegisteredCount += 1;

      if (tier === "T3") tier3Count += 1;
      else if (tier === "T2") tier2Count += 1;
      else tier1Count += 1;

      totalActiveTakmirs += activeTakmirCount;
      totalFacilities += facilityCount;
      totalFacilityUnits += facilityTotalQty;
      totalActivitiesAnswered += activityAnsweredCount;
      totalActivitiesActive += activityYesCount;
      totalDocuments += documentCount;
      totalCompletionSum += m.completionPercentage;

      verificationCounts.set(
        verificationStatusLabel,
        (verificationCounts.get(verificationStatusLabel) ?? 0) + 1,
      );
      publicationCounts.set(
        publicationStatusLabel,
        (publicationCounts.get(publicationStatusLabel) ?? 0) + 1,
      );
      if (latestBranding) {
        const bKey = formatLabel(BRANDING_TYPE_LABELS, latestBranding.type);
        brandingCounts.set(bKey, (brandingCounts.get(bKey) ?? 0) + 1);
      }
      if (latestPapanisasi) {
        const pKey = formatLabel(PAPANISASI_STATUS_LABELS, latestPapanisasi.status);
        papanisasiCounts.set(pKey, (papanisasiCounts.get(pKey) ?? 0) + 1);
      }

      const dEntry = districtMap.get(m.district.code) ?? {
        districtCode: m.district.code,
        districtName: m.district.name,
        total: 0,
        masjidCount: 0,
        mushollaCount: 0,
        verifiedCount: 0,
        pendingCount: 0,
        revisionCount: 0,
        draftCount: 0,
        rejectedCount: 0,
        publishedCount: 0,
        tier1Count: 0,
        tier2Count: 0,
        tier3Count: 0,
        activeTakmirCount: 0,
        facilityCount: 0,
        activityYesCount: 0,
        completionSum: 0,
      };
      dEntry.total += 1;
      if (m.type === "MASJID") dEntry.masjidCount += 1;
      else if (m.type === "MUSHOLLA") dEntry.mushollaCount += 1;
      if (m.verificationStatus === "TERVERIFIKASI") dEntry.verifiedCount += 1;
      else if (PENDING_VERIFICATION_STATUSES.has(m.verificationStatus)) dEntry.pendingCount += 1;
      else if (m.verificationStatus === "PERLU_REVISI") dEntry.revisionCount += 1;
      else if (m.verificationStatus === "DITOLAK") dEntry.rejectedCount += 1;
      else dEntry.draftCount += 1;
      if (m.publicationStatus === "DISETUJUI") dEntry.publishedCount += 1;
      if (tier === "T3") dEntry.tier3Count += 1;
      else if (tier === "T2") dEntry.tier2Count += 1;
      else dEntry.tier1Count += 1;
      dEntry.activeTakmirCount += activeTakmirCount;
      dEntry.facilityCount += facilityCount;
      dEntry.activityYesCount += activityYesCount;
      dEntry.completionSum += m.completionPercentage;
      districtMap.set(m.district.code, dEntry);
    }

    const totalMosques = records.length;
    const districts: DistrictComprehensiveRow[] = [...districtMap.values()]
      .map((d) => ({
        districtCode: d.districtCode,
        districtName: d.districtName,
        total: d.total,
        masjidCount: d.masjidCount,
        mushollaCount: d.mushollaCount,
        verifiedCount: d.verifiedCount,
        pendingCount: d.pendingCount,
        revisionCount: d.revisionCount,
        draftCount: d.draftCount,
        rejectedCount: d.rejectedCount,
        publishedCount: d.publishedCount,
        tier1Count: d.tier1Count,
        tier2Count: d.tier2Count,
        tier3Count: d.tier3Count,
        activeTakmirCount: d.activeTakmirCount,
        facilityCount: d.facilityCount,
        activityYesCount: d.activityYesCount,
        avgCompletionPct: d.total > 0 ? Math.round(d.completionSum / d.total) : 0,
      }))
      .sort((a, b) => b.total - a.total || a.districtName.localeCompare(b.districtName));

    const statusBreakdown: StatusDistributionRow[] = [
      ...[...verificationCounts.entries()].map(([statusLabel, count]) => ({
        category: "Status Verifikasi",
        statusLabel,
        count,
        percentage: `${toPct(count, totalMosques)}%`,
      })),
      ...[...publicationCounts.entries()].map(([statusLabel, count]) => ({
        category: "Status Publikasi",
        statusLabel,
        count,
        percentage: `${toPct(count, totalMosques)}%`,
      })),
      {
        category: "Tier Registrasi LTMNU",
        statusLabel: `T1 — ${LTMNU_TIER_LABELS.T1}`,
        count: tier1Count,
        percentage: `${toPct(tier1Count, totalMosques)}%`,
      },
      {
        category: "Tier Registrasi LTMNU",
        statusLabel: `T2 — ${LTMNU_TIER_LABELS.T2}`,
        count: tier2Count,
        percentage: `${toPct(tier2Count, totalMosques)}%`,
      },
      {
        category: "Tier Registrasi LTMNU",
        statusLabel: `T3 — ${LTMNU_TIER_LABELS.T3}`,
        count: tier3Count,
        percentage: `${toPct(tier3Count, totalMosques)}%`,
      },
      ...[...brandingCounts.entries()].map(([statusLabel, count]) => ({
        category: "Permohonan Layanan Branding",
        statusLabel,
        count,
        percentage: `${toPct(count, totalMosques)}%`,
      })),
      ...[...papanisasiCounts.entries()].map(([statusLabel, count]) => ({
        category: "Pengajuan Papanisasi",
        statusLabel,
        count,
        percentage: `${toPct(count, totalMosques)}%`,
      })),
    ];

    const executive: ExecutiveSummaryMetrics = {
      totalMosques,
      masjidCount,
      mushollaCount,
      verifiedCount,
      verifiedPct: toPct(verifiedCount, totalMosques),
      pendingCount,
      revisionCount,
      draftCount,
      rejectedCount,
      publishedCount,
      publishedPct: toPct(publishedCount, totalMosques),
      nuAffiliatedCount,
      nuAffiliatedPct: toPct(nuAffiliatedCount, totalMosques),
      simasRegisteredCount,
      tier1Count,
      tier2Count,
      tier3Count,
      totalActiveTakmirs,
      totalFacilities,
      totalFacilityUnits,
      totalActivitiesAnswered,
      totalActivitiesActive,
      totalDocuments,
      avgCompletionPct: totalMosques > 0 ? Math.round(totalCompletionSum / totalMosques) : 0,
      districtCoveredCount: districts.length,
    };

    const filterParts: string[] = [];
    if (reportScope === "PENGURUS_MASJID") {
      const ownMosque = detailedMosques[0];
      filterParts.push(
        ownMosque
          ? `${ownMosque.name} (${ownMosque.ltmnuCode})`
          : "Data Masjid / Musholla Pengurus",
      );
    } else {
      if (meta.filter?.districtCode) {
        const matched = districts.find((d) => d.districtCode === meta.filter?.districtCode);
        filterParts.push(`Kecamatan: ${matched?.districtName ?? meta.filter.districtCode}`);
      } else if (meta.filter?.districtName) {
        filterParts.push(`Kecamatan: ${meta.filter.districtName}`);
      }
      if (meta.filter?.verificationStatus) {
        filterParts.push(
          `Status: ${formatLabel(VERIFICATION_STATUS_LABELS, meta.filter.verificationStatus)}`,
        );
      }
      if (meta.filter?.type) {
        filterParts.push(`Jenis: ${meta.filter.type === "MUSHOLLA" ? "Musholla" : "Masjid"}`);
      }
    }

    const reportMetaByScope: Readonly<
      Record<
        ReportScope,
        {
          readonly title: string;
          readonly subtitle: string;
          readonly signerLeft: string;
          readonly signerRight: string;
        }
      >
    > = {
      PENGURUS_MASJID: {
        title: "LAPORAN RESMI PROFIL, PENGURUS TAKMIR, FASILITAS & KEGIATAN MASJID",
        subtitle: "Dokumen Resmi Pengurus Masjid / Musholla Terdaftar pada LTMNU Kota Tangerang",
        signerLeft: "Ketua Takmir / Pengurus Masjid",
        signerRight: "Penyusun Laporan (Pengurus Masjid)",
      },
      ADMIN_LTMNU: {
        title:
          "LAPORAN RESMI OPERASIONAL VERIFIKASI, PENDATAAN MASJID, TAKMIR, FASILITAS & KEGIATAN",
        subtitle:
          "Dokumen Resmi Operasional Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang",
        signerLeft: "Ketua LTMNU Kota Tangerang",
        signerRight: "Penyusun Laporan (Admin LTMNU)",
      },
      SUPER_ADMIN: {
        title:
          "LAPORAN RESMI EKSEKUTIF & AUDIT PENDATAAN MASJID, TAKMIR, FASILITAS, KEGIATAN & LAYANAN",
        subtitle:
          "Dokumen Resmi Eksekutif PCNU / Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang",
        signerLeft: "Pimpinan PCNU / Ketua LTMNU Kota Tangerang",
        signerRight: "Penyusun & Auditor Sistem (Super Admin)",
      },
    };

    const scopeMeta = reportMetaByScope[reportScope];

    return {
      documentNumber,
      reportScope,
      reportTitle: scopeMeta.title,
      reportSubtitle: scopeMeta.subtitle,
      includeAccountColumns,
      includeRegionalRecap,
      signerLeftTitle: scopeMeta.signerLeft,
      signerRightTitle: scopeMeta.signerRight,
      generatedAtIso: now.toISOString(),
      generatedAtDisplay: `${DATETIME_FORMATTER.format(now)} WIB`,
      generatedByName: meta.generatedByName,
      generatedByRole: formatLabel(ROLE_LABELS, meta.generatedByRole),
      filterSummary:
        filterParts.length > 0 ? filterParts.join(" | ") : "Seluruh Wilayah Kota Tangerang",
      executive,
      mosques: detailedMosques,
      takmirs: takmirRows,
      facilities: facilityRows,
      activities: activityRows,
      districts,
      statusBreakdown,
    };
  }

  private getMosqueTable(payload: ComprehensiveReportPayload) {
    const includeAcc = payload.includeAccountColumns;
    const headers = [
      "No",
      "Kode LTMNU",
      "Tier LTMNU",
      "Nama Masjid / Musholla",
      "Nama Populer",
      "Jenis",
      "Tahun Berdiri",
      "Terdaftar SIMAS",
      "Nomor SIMAS",
      "Kecamatan",
      "Kelurahan",
      "Alamat Lengkap",
      "Kode Pos",
      "Google Maps",
      "Latitude",
      "Longitude",
      "Telepon",
      "Email",
      "Pendiri",
      "Status Tanah",
      "Luas Tanah (m2)",
      "Status Bangunan",
      "No. Sertifikat AIW",
      "Identitas Ke-NU-an",
      "Amaliyah Ke-NU-an",
      "Madzhab Fiqih",
      "Pedoman Aqidah",
      "Rujukan Tasawuf",
      "Tipologi",
      "Karakteristik Masjid",
      "Kapasitas Jamaah",
      "Media Sosial",
      ...(includeAcc ? ["Akun Pengurus", "Email Pengurus", "HP Pengurus"] : []),
      "Ketua / Kontak Takmir",
      "No. HP Ketua",
      "Jml Takmir Aktif",
      "Jml Jenis Fasilitas",
      "Total Unit Fasilitas",
      "Kegiatan Aktif (Ya/Terisi)",
      "Jml Dokumen",
      "Kelengkapan Profil (%)",
      "Status Verifikasi",
      "Status Publikasi",
      "Layanan Branding Terakhir",
      "Status Papanisasi",
      "Tgl Verifikasi",
      "Tgl Publikasi",
      "Tgl Terdaftar",
    ];
    const widths = [
      40,
      175,
      165,
      200,
      140,
      80,
      80,
      95,
      130,
      120,
      120,
      240,
      75,
      180,
      85,
      85,
      115,
      160,
      150,
      120,
      95,
      120,
      130,
      140,
      220,
      120,
      130,
      130,
      120,
      220,
      95,
      220,
      ...(includeAcc ? [150, 160, 120] : []),
      150,
      120,
      95,
      100,
      100,
      125,
      85,
      110,
      130,
      140,
      180,
      135,
      100,
      100,
      100,
    ];
    const rows = payload.mosques.map((m, idx) => [
      idx + 1,
      m.ltmnuCode,
      m.tierLabel,
      m.name,
      m.popularName,
      m.typeLabel,
      m.foundedYear ?? "-",
      m.simasRegistered ? "Ya" : "Tidak",
      m.simasNumber,
      m.districtName,
      m.subDistrictName,
      m.fullAddress,
      m.postalCode,
      m.googleMapsUrl,
      m.latitude ?? "-",
      m.longitude ?? "-",
      m.phone,
      m.email,
      m.founders,
      m.landStatus,
      m.landAreaSqm ?? "-",
      m.buildingStatus,
      m.aiwCertificateNumber,
      m.keNuanIdentity,
      m.keNuanAmaliyah,
      m.fiqhMadzhab,
      m.aqidahGuideline,
      m.tasawufReference,
      m.typology,
      m.characteristicsSummary,
      m.capacity ?? "-",
      m.socialMediaSummary,
      ...(includeAcc ? [m.managerAccountName, m.managerAccountEmail, m.managerAccountPhone] : []),
      m.chairmanName,
      m.chairmanPhone,
      m.activeTakmirCount,
      m.facilityCount,
      m.facilityTotalQty,
      `${m.activityYesCount}/${m.activityAnsweredCount}`,
      m.documentCount,
      m.completionPercentage,
      m.verificationStatusLabel,
      m.publicationStatusLabel,
      m.latestBrandingLabel,
      m.latestPapanisasiLabel,
      m.verifiedAt,
      m.publishedAt,
      m.createdAt,
    ]);
    return { headers, widths, rows };
  }

  private getTakmirTable(payload: ComprehensiveReportPayload) {
    const headers = [
      "No",
      "Kode LTMNU",
      "Nama Masjid / Musholla",
      "Kecamatan",
      "Nama Pengurus",
      "Jenis Kelamin",
      "Tempat & Tanggal Lahir",
      "Pendidikan Terakhir",
      "Pendidikan Pesantren",
      "Nama Pesantren",
      "No. HP / WhatsApp",
      "Alamat Pengurus",
      "Jabatan Utama",
      "Bidang",
      "Tugas Tambahan",
      "Kompetensi",
      "Masa Bakti",
      "Amanah Organisasi NU",
      "Status",
    ];
    const widths = [
      40, 175, 190, 125, 165, 95, 150, 120, 110, 150, 125, 220, 140, 150, 180, 160, 105, 220, 85,
    ];
    const rows = payload.takmirs.map((t, idx) => [
      idx + 1,
      t.mosqueLtmnuCode,
      t.mosqueName,
      t.districtName,
      t.fullName,
      t.gender,
      t.birthInfo,
      t.lastEducation,
      t.pesantrenEducation,
      t.pesantrenName,
      t.phone,
      t.address,
      t.primaryRole,
      t.bidang,
      t.additionalTasks,
      t.competencies,
      t.servicePeriod,
      t.nuAmanahSummary,
      t.isActive,
    ]);
    return { headers, widths, rows };
  }

  private getFacilityTable(payload: ComprehensiveReportPayload) {
    const headers = [
      "No",
      "Kode LTMNU",
      "Nama Masjid / Musholla",
      "Jenis",
      "Kecamatan",
      "Kelurahan",
      "Kategori Fasilitas",
      "Nama Fasilitas",
      "Jumlah",
      "Satuan",
      "Kondisi",
      "Catatan",
    ];
    const widths = [40, 175, 190, 80, 120, 120, 160, 200, 75, 85, 100, 220];
    const rows = payload.facilities.map((f, idx) => [
      idx + 1,
      f.mosqueLtmnuCode,
      f.mosqueName,
      f.mosqueTypeLabel,
      f.districtName,
      f.subDistrictName,
      f.category,
      f.name,
      f.qty,
      f.unit,
      f.condition,
      f.notes,
    ]);
    return { headers, widths, rows };
  }

  private getActivityTable(payload: ComprehensiveReportPayload) {
    const headers = [
      "No",
      "Kode LTMNU",
      "Nama Masjid / Musholla",
      "Kecamatan",
      "Kode Bidang",
      "Nama Bidang Kegiatan",
      "Kode Indikator",
      "Uraian Kegiatan / Indikator",
      "Status Pelaksanaan",
      "Catatan",
    ];
    const widths = [40, 175, 190, 120, 85, 220, 95, 340, 115, 200];
    const rows = payload.activities.map((a, idx) => [
      idx + 1,
      a.mosqueLtmnuCode,
      a.mosqueName,
      a.districtName,
      a.sectionCode,
      a.sectionTitle,
      a.questionCode,
      a.questionLabel,
      a.answerLabel,
      a.notes,
    ]);
    return { headers, widths, rows };
  }

  private getDistrictTable(payload: ComprehensiveReportPayload) {
    const headers = [
      "No",
      "Kecamatan",
      "Total Masjid & Musholla",
      "Masjid",
      "Musholla",
      "Terverifikasi",
      "Menunggu Verifikasi",
      "Perlu Perbaikan",
      "Draf / Belum Mengisi",
      "Ditolak",
      "Terpublikasi",
      "Tier T1 (Terverifikasi)",
      "Tier T2 (Publikasi + QR)",
      "Tier T3 (Papanisasi)",
      "Total Takmir Aktif",
      "Total Fasilitas",
      "Kegiatan Aktif (Ya)",
      "Rata-rata Kelengkapan (%)",
    ];
    const widths = [
      40, 150, 120, 80, 80, 100, 120, 105, 120, 80, 100, 125, 135, 120, 110, 100, 115, 130,
    ];
    const rows: (string | number)[][] = payload.districts.map((d, idx) => [
      idx + 1,
      d.districtName,
      d.total,
      d.masjidCount,
      d.mushollaCount,
      d.verifiedCount,
      d.pendingCount,
      d.revisionCount,
      d.draftCount,
      d.rejectedCount,
      d.publishedCount,
      d.tier1Count,
      d.tier2Count,
      d.tier3Count,
      d.activeTakmirCount,
      d.facilityCount,
      d.activityYesCount,
      d.avgCompletionPct,
    ]);

    if (payload.districts.length > 0) {
      const e = payload.executive;
      rows.push([
        "",
        "TOTAL KESELURUHAN",
        e.totalMosques,
        e.masjidCount,
        e.mushollaCount,
        e.verifiedCount,
        e.pendingCount,
        e.revisionCount,
        e.draftCount,
        e.rejectedCount,
        e.publishedCount,
        e.tier1Count,
        e.tier2Count,
        e.tier3Count,
        e.totalActiveTakmirs,
        e.totalFacilities,
        e.totalActivitiesActive,
        e.avgCompletionPct,
      ]);
    }
    return { headers, widths, rows };
  }

  private getStatusTable(payload: ComprehensiveReportPayload) {
    const headers = ["No", "Kategori", "Status / Klasifikasi", "Jumlah", "Persentase"];
    const widths = [40, 190, 220, 90, 100];
    const rows = payload.statusBreakdown.map((item, idx) => [
      idx + 1,
      item.category,
      item.statusLabel,
      item.count,
      item.percentage,
    ]);
    return { headers, widths, rows };
  }

  private getExecutiveSheet(payload: ComprehensiveReportPayload): ExcelWorksheetDef {
    const e = payload.executive;
    const isManager = payload.reportScope === "PENGURUS_MASJID";
    const ownMosque = payload.mosques[0];
    const rows: (string | number)[][] = isManager
      ? [
          [1, "Nama Masjid / Musholla", ownMosque?.name ?? "-", ownMosque?.typeLabel ?? "-"],
          [2, "Kode Registrasi LTMNU", ownMosque?.ltmnuCode ?? "-", ownMosque?.tierLabel ?? "-"],
          [
            3,
            "Nomor SIMAS Kemenag",
            ownMosque?.simasNumber ?? "-",
            ownMosque?.simasRegistered ? "Terdaftar SIMAS" : "Belum terdaftar SIMAS",
          ],
          [
            4,
            "Wilayah",
            ownMosque ? `Kel. ${ownMosque.subDistrictName}, Kec. ${ownMosque.districtName}` : "-",
            ownMosque?.fullAddress ?? "-",
          ],
          [
            5,
            "Status Verifikasi LTMNU",
            ownMosque?.verificationStatusLabel ?? "-",
            `Tgl Verifikasi: ${ownMosque?.verifiedAt ?? "-"}`,
          ],
          [
            6,
            "Status Publikasi Portal",
            ownMosque?.publicationStatusLabel ?? "-",
            `Tgl Publikasi: ${ownMosque?.publishedAt ?? "-"}`,
          ],
          [
            7,
            "Layanan Branding & Papanisasi",
            ownMosque?.latestBrandingLabel ?? "-",
            `Papanisasi: ${ownMosque?.latestPapanisasiLabel ?? "-"}`,
          ],
          [
            8,
            "Kelengkapan Profil Masjid",
            `${ownMosque?.completionPercentage ?? 0}%`,
            "Skor kelengkapan profil pada TakmirDigital",
          ],
          [
            9,
            "Total Pengurus / Takmir Aktif",
            e.totalActiveTakmirs,
            "Rincian lengkap pada Sheet Data Pengurus Takmir",
          ],
          [
            10,
            "Total Item Fasilitas Terdata",
            e.totalFacilities,
            `Total ${e.totalFacilityUnits} unit fasilitas pada Sheet Data Fasilitas`,
          ],
          [
            11,
            "Indikator Kegiatan Aktif (Ya)",
            e.totalActivitiesActive,
            `Dari ${e.totalActivitiesAnswered} indikator 7 bidang pada Sheet Data Kegiatan`,
          ],
          [
            12,
            "Total Dokumen Terunggah",
            e.totalDocuments,
            "Dokumen legalitas, SK takmir, dan foto pendukung",
          ],
        ]
      : [
          [
            1,
            "Total Masjid & Musholla Terdaftar",
            e.totalMosques,
            `${e.masjidCount} Masjid, ${e.mushollaCount} Musholla`,
          ],
          [
            2,
            "Cakupan Kecamatan",
            e.districtCoveredCount,
            "Jumlah kecamatan di Kota Tangerang dengan data terdaftar",
          ],
          [
            3,
            "Terverifikasi Resmi LTMNU",
            e.verifiedCount,
            `${e.verifiedPct}% dari total terdaftar`,
          ],
          [
            4,
            "Menunggu Proses Verifikasi",
            e.pendingCount,
            "Diajukan / Dalam Pemeriksaan / Direkomendasikan",
          ],
          [
            5,
            "Perlu Perbaikan (Revisi)",
            e.revisionCount,
            "Menunggu pembaruan data dari pengurus masjid",
          ],
          [6, "Draf / Belum Mengisi", e.draftCount, "Belum diajukan verifikasi"],
          [7, "Ditolak", e.rejectedCount, "Verifikasi tidak disetujui"],
          [
            8,
            "Terpublikasi di Portal Publik",
            e.publishedCount,
            `${e.publishedPct}% dari total terdaftar`,
          ],
          [
            9,
            "Berafiliasi / Berkarakter Ke-NU-an",
            e.nuAffiliatedCount,
            `${e.nuAffiliatedPct}% dari total terdaftar`,
          ],
          [
            10,
            "Terdaftar SIMAS Kemenag",
            e.simasRegisteredCount,
            "Memiliki nomor registrasi SIMAS",
          ],
          [11, "Tier T1 — Terverifikasi", e.tier1Count, "Registrasi dasar terverifikasi"],
          [
            12,
            "Tier T2 — Terpublikasi + QR LTMNU",
            e.tier2Count,
            "Publikasi portal & stiker QR Code LTMNU",
          ],
          [
            13,
            "Tier T3 — Terpasang Papanisasi",
            e.tier3Count,
            "Publikasi, QR & Papanisasi/Plang NU",
          ],
          [
            14,
            "Rata-rata Kelengkapan Profil",
            `${e.avgCompletionPct}%`,
            "Skor rata-rata kelengkapan profil masjid",
          ],
          [
            15,
            "Total Pengurus / Takmir Aktif",
            e.totalActiveTakmirs,
            "Tercatat dalam Sheet Data Pengurus Takmir",
          ],
          [
            16,
            "Total Item Fasilitas Terdata",
            e.totalFacilities,
            `Total ${e.totalFacilityUnits} unit fasilitas tercatat di Sheet Data Fasilitas`,
          ],
          [
            17,
            "Indikator Kegiatan Aktif (Ya)",
            e.totalActivitiesActive,
            `Dari ${e.totalActivitiesAnswered} indikator 7 bidang yang diisi di Sheet Data Kegiatan`,
          ],
          [
            18,
            "Total Dokumen Terunggah",
            e.totalDocuments,
            "Dokumen legalitas, SK takmir, foto masjid, dan bukti pendukung",
          ],
        ];

    return {
      name: isManager ? "Ringkasan Masjid" : "Ringkasan Eksekutif",
      institutionHeader: "LEMBAGA TAKMIR MASJID NAHDLATUL ULAMA (LTMNU) — PCNU KOTA TANGERANG",
      title: payload.reportTitle,
      subtitle: `No. Dokumen: ${payload.documentNumber} | Dicetak: ${payload.generatedAtDisplay} | Penyusun: ${payload.generatedByName} (${payload.generatedByRole}) | Cakupan: ${payload.filterSummary}`,
      headers: ["No", "Indikator / Metrik Resmi", "Nilai", "Keterangan"],
      columnWidths: [40, 280, 160, 320],
      rows,
    };
  }

  generateExcelXml(payload: ComprehensiveReportPayload, type: ReportExportType): string {
    const institutionHeader = "LEMBAGA TAKMIR MASJID NAHDLATUL ULAMA (LTMNU) — PCNU KOTA TANGERANG";
    const subtitle = `No. Dokumen: ${payload.documentNumber} | Dicetak: ${payload.generatedAtDisplay} | Penyusun: ${payload.generatedByName} | Cakupan: ${payload.filterSummary}`;
    const sheets: ExcelWorksheetDef[] = [];

    if (type === "complete") {
      const mosques = this.getMosqueTable(payload);
      const takmirs = this.getTakmirTable(payload);
      const facilities = this.getFacilityTable(payload);
      const activities = this.getActivityTable(payload);

      sheets.push(
        this.getExecutiveSheet(payload),
        {
          name: "Data Lengkap Masjid",
          institutionHeader,
          title: "DATA LENGKAP MASJID & MUSHOLLA — LTMNU KOTA TANGERANG",
          subtitle,
          headers: mosques.headers,
          columnWidths: mosques.widths,
          rows: mosques.rows,
        },
        {
          name: "Data Pengurus Takmir",
          institutionHeader,
          title: "DATA LENGKAP PENGURUS / TAKMIR MASJID & AMANAH NU",
          subtitle,
          headers: takmirs.headers,
          columnWidths: takmirs.widths,
          rows: takmirs.rows,
        },
        {
          name: "Data Fasilitas Masjid",
          institutionHeader,
          title: "DATA LENGKAP INVENTARIS FASILITAS MASJID & MUSHOLLA",
          subtitle,
          headers: facilities.headers,
          columnWidths: facilities.widths,
          rows: facilities.rows,
        },
        {
          name: "Data Kegiatan Masjid",
          institutionHeader,
          title: "DATA LENGKAP KEGIATAN & ASESMEN 7 BIDANG MASJID",
          subtitle,
          headers: activities.headers,
          columnWidths: activities.widths,
          rows: activities.rows,
        },
      );

      if (payload.includeRegionalRecap) {
        const districts = this.getDistrictTable(payload);
        const status = this.getStatusTable(payload);
        sheets.push(
          {
            name: "Rekap per Kecamatan",
            institutionHeader,
            title: "REKAPITULASI DATA PER KECAMATAN — LTMNU KOTA TANGERANG",
            subtitle,
            headers: districts.headers,
            columnWidths: districts.widths,
            rows: districts.rows,
          },
          {
            name: "Rekap Status & Layanan",
            institutionHeader,
            title: "REKAPITULASI STATUS VERIFIKASI, PUBLIKASI, TIER & LAYANAN",
            subtitle,
            headers: status.headers,
            columnWidths: status.widths,
            rows: status.rows,
          },
        );
      }
    } else if (type === "mosques") {
      const mosques = this.getMosqueTable(payload);
      sheets.push({
        name: "Data Lengkap Masjid",
        institutionHeader,
        title: "DATA LENGKAP MASJID & MUSHOLLA — LTMNU KOTA TANGERANG",
        subtitle,
        headers: mosques.headers,
        columnWidths: mosques.widths,
        rows: mosques.rows,
      });
    } else if (type === "takmirs") {
      const takmirs = this.getTakmirTable(payload);
      sheets.push({
        name: "Data Pengurus Takmir",
        institutionHeader,
        title: "DATA LENGKAP PENGURUS / TAKMIR MASJID & AMANAH NU",
        subtitle,
        headers: takmirs.headers,
        columnWidths: takmirs.widths,
        rows: takmirs.rows,
      });
    } else if (type === "facilities") {
      const facilities = this.getFacilityTable(payload);
      sheets.push({
        name: "Data Fasilitas Masjid",
        institutionHeader,
        title: "DATA LENGKAP INVENTARIS FASILITAS MASJID & MUSHOLLA",
        subtitle,
        headers: facilities.headers,
        columnWidths: facilities.widths,
        rows: facilities.rows,
      });
    } else if (type === "activities") {
      const activities = this.getActivityTable(payload);
      sheets.push({
        name: "Data Kegiatan Masjid",
        institutionHeader,
        title: "DATA LENGKAP KEGIATAN & ASESMEN 7 BIDANG MASJID",
        subtitle,
        headers: activities.headers,
        columnWidths: activities.widths,
        rows: activities.rows,
      });
    } else if (type === "district") {
      const districts = this.getDistrictTable(payload);
      sheets.push({
        name: "Rekap per Kecamatan",
        institutionHeader,
        title: "REKAPITULASI DATA PER KECAMATAN — LTMNU KOTA TANGERANG",
        subtitle,
        headers: districts.headers,
        columnWidths: districts.widths,
        rows: districts.rows,
      });
    } else if (type === "status") {
      const status = this.getStatusTable(payload);
      sheets.push({
        name: "Rekap Status & Layanan",
        institutionHeader,
        title: "REKAPITULASI STATUS VERIFIKASI, PUBLIKASI, TIER & LAYANAN",
        subtitle,
        headers: status.headers,
        columnWidths: status.widths,
        rows: status.rows,
      });
    }

    return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Institution">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#16734F"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Title">
      <Font ss:FontName="Calibri" ss:Size="13" ss:Bold="1" ss:Color="#064D36"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Subtitle">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Italic="1" ss:Color="#475569"/>
      <Alignment ss:Vertical="Center"/>
    </Style>
    <Style ss:ID="Header">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#16734F" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#064D36"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#064D36"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#064D36"/>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#064D36"/>
      </Borders>
    </Style>
    <Style ss:ID="Row">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#172B24"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="RowNum">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#172B24"/>
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="RowAlt">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#172B24"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
    <Style ss:ID="RowAltNum">
      <Font ss:FontName="Calibri" ss:Size="10" ss:Color="#172B24"/>
      <Interior ss:Color="#F8FAFC" ss:Pattern="Solid"/>
      <Alignment ss:Horizontal="Right" ss:Vertical="Center"/>
      <Borders>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#E2E8F0"/>
      </Borders>
    </Style>
  </Styles>
  ${sheets.map(renderExcelWorksheet).join("\n")}
</Workbook>`;
  }

  generateUnifiedCsv(payload: ComprehensiveReportPayload): string {
    const execSheet = this.getExecutiveSheet(payload);
    const mosques = this.getMosqueTable(payload);
    const takmirs = this.getTakmirTable(payload);
    const facilities = this.getFacilityTable(payload);
    const activities = this.getActivityTable(payload);

    const sections: {
      readonly heading: string;
      readonly headers: readonly string[];
      readonly rows: readonly (readonly (string | number | null | undefined)[])[];
    }[] = [
      {
        heading:
          payload.reportScope === "PENGURUS_MASJID"
            ? "=== BAGIAN I: RINGKASAN PROFIL & STATUS MASJID ==="
            : "=== BAGIAN I: RINGKASAN EKSEKUTIF & STATISTIK UTAMA ===",
        headers: execSheet.headers,
        rows: execSheet.rows,
      },
      {
        heading: "=== BAGIAN II: DATA LENGKAP MASJID & MUSHOLLA ===",
        headers: mosques.headers,
        rows: mosques.rows,
      },
      {
        heading: "=== BAGIAN III: DATA PENGURUS / TAKMIR MASJID & AMANAH NU ===",
        headers: takmirs.headers,
        rows: takmirs.rows,
      },
      {
        heading: "=== BAGIAN IV: DATA INVENTARIS FASILITAS MASJID ===",
        headers: facilities.headers,
        rows: facilities.rows,
      },
      {
        heading: "=== BAGIAN V: DATA KEGIATAN & ASESMEN 7 BIDANG MASJID ===",
        headers: activities.headers,
        rows: activities.rows,
      },
    ];

    if (payload.includeRegionalRecap) {
      const districts = this.getDistrictTable(payload);
      const status = this.getStatusTable(payload);
      sections.push(
        {
          heading: "=== BAGIAN VI: REKAPITULASI DATA PER KECAMATAN ===",
          headers: districts.headers,
          rows: districts.rows,
        },
        {
          heading: "=== BAGIAN VII: DISTRIBUSI STATUS VERIFIKASI, PUBLIKASI, TIER & LAYANAN ===",
          headers: status.headers,
          rows: status.rows,
        },
      );
    }

    const lines: string[] = [
      ["LEMBAGA TAKMIR MASJID NAHDLATUL ULAMA (LTMNU) — PCNU KOTA TANGERANG"]
        .map(escapeCsvCell)
        .join(","),
      [payload.reportTitle].map(escapeCsvCell).join(","),
      [
        `No. Dokumen: ${payload.documentNumber}`,
        `Dicetak pada: ${payload.generatedAtDisplay}`,
        `Penyusun: ${payload.generatedByName} (${payload.generatedByRole})`,
        `Cakupan: ${payload.filterSummary}`,
      ]
        .map(escapeCsvCell)
        .join(","),
      "",
    ];

    for (const section of sections) {
      lines.push(escapeCsvCell(section.heading));
      lines.push(section.headers.map(escapeCsvCell).join(","));
      for (const row of section.rows) {
        lines.push(row.map(escapeCsvCell).join(","));
      }
      lines.push("");
    }

    return `\uFEFF${lines.join("\r\n")}`;
  }

  buildUnifiedFilename(
    payload: ComprehensiveReportPayload,
    format: "excel" | "csv",
    now = new Date(),
  ): string {
    const stamp = now.toISOString().slice(0, 10);
    const ext = format === "excel" ? "xls" : "csv";

    if (payload.reportScope === "PENGURUS_MASJID") {
      const rawName = payload.mosques[0]?.name ?? "masjid";
      const slug = rawName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
      return `laporan-resmi-${slug || "masjid"}-${stamp}.${ext}`;
    }

    if (payload.reportScope === "SUPER_ADMIN") {
      return `laporan-resmi-eksekutif-ltmnu-${stamp}.${ext}`;
    }

    return `laporan-resmi-operasional-ltmnu-${stamp}.${ext}`;
  }

  generateCsv(payload: ComprehensiveReportPayload, type: ReportExportType): string {
    const table =
      type === "district"
        ? this.getDistrictTable(payload)
        : type === "status"
          ? this.getStatusTable(payload)
          : type === "takmirs"
            ? this.getTakmirTable(payload)
            : type === "facilities"
              ? this.getFacilityTable(payload)
              : type === "activities"
                ? this.getActivityTable(payload)
                : this.getMosqueTable(payload);

    const metaLines = [
      ["LEMBAGA TAKMIR MASJID NAHDLATUL ULAMA (LTMNU) — PCNU KOTA TANGERANG"],
      [
        `No. Dokumen: ${payload.documentNumber}`,
        `Dicetak pada: ${payload.generatedAtDisplay}`,
        `Penyusun: ${payload.generatedByName}`,
        `Cakupan: ${payload.filterSummary}`,
      ],
      [],
    ];

    const lines = [
      ...metaLines.map((row) => row.map(escapeCsvCell).join(",")),
      table.headers.map(escapeCsvCell).join(","),
      ...table.rows.map((row) => row.map(escapeCsvCell).join(",")),
    ];

    return `\uFEFF${lines.join("\r\n")}`;
  }

  buildFilename(type: ReportExportType, format: "excel" | "csv", now = new Date()): string {
    const stamp = now.toISOString().slice(0, 10);
    const ext = format === "excel" ? "xls" : "csv";
    const prefixMap: Readonly<Record<ReportExportType, string>> = {
      complete: "laporan-resmi-lengkap-ltmnu",
      mosques: "laporan-resmi-data-masjid-ltmnu",
      takmirs: "laporan-resmi-pengurus-takmir-ltmnu",
      facilities: "laporan-resmi-fasilitas-masjid-ltmnu",
      activities: "laporan-resmi-kegiatan-masjid-ltmnu",
      district: "laporan-resmi-rekap-kecamatan-ltmnu",
      status: "laporan-resmi-status-layanan-ltmnu",
    };
    return `${prefixMap[type]}-${stamp}.${ext}`;
  }
}
