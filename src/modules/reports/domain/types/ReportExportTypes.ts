import type { LtmnuRegistrationTier } from "@/modules/mosques/domain/utils/ltmnuCodeGenerator";

export type ReportExportType =
  | "complete"
  | "mosques"
  | "takmirs"
  | "facilities"
  | "activities"
  | "district"
  | "status";

export type ReportExportFormat = "excel" | "csv" | "json";

export type ReportScope = "PENGURUS_MASJID" | "ADMIN_LTMNU" | "SUPER_ADMIN";

export interface ReportExportFilter {
  readonly mosqueId?: string;
  readonly districtCode?: string;
  readonly districtName?: string;
  readonly verificationStatus?: string;
  readonly type?: string;
}

export interface DetailedMosqueReportRow {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly tier: LtmnuRegistrationTier;
  readonly tierLabel: string;
  readonly name: string;
  readonly popularName: string;
  readonly type: string;
  readonly typeLabel: string;
  readonly foundedYear: number | null;
  readonly simasRegistered: boolean;
  readonly simasNumber: string;
  readonly shortDescription: string;
  readonly districtCode: string;
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly fullAddress: string;
  readonly postalCode: string;
  readonly googleMapsUrl: string;
  readonly latitude: number | null;
  readonly longitude: number | null;
  readonly phone: string;
  readonly email: string;
  readonly founders: string;
  readonly landStatus: string;
  readonly landAreaSqm: number | null;
  readonly buildingStatus: string;
  readonly aiwCertificateNumber: string;
  readonly keNuanIdentity: string;
  readonly keNuanAmaliyah: string;
  readonly fiqhMadzhab: string;
  readonly aqidahGuideline: string;
  readonly tasawufReference: string;
  readonly typology: string;
  readonly characteristicsSummary: string;
  readonly capacity: number | null;
  readonly socialMediaSummary: string;
  readonly managerAccountName: string;
  readonly managerAccountEmail: string;
  readonly managerAccountPhone: string;
  readonly chairmanName: string;
  readonly chairmanPhone: string;
  readonly activeTakmirCount: number;
  readonly facilityCount: number;
  readonly facilityTotalQty: number;
  readonly activityYesCount: number;
  readonly activityAnsweredCount: number;
  readonly documentCount: number;
  readonly socialMediaCount: number;
  readonly completionPercentage: number;
  readonly verificationStatus: string;
  readonly verificationStatusLabel: string;
  readonly publicationStatus: string;
  readonly publicationStatusLabel: string;
  readonly latestBrandingLabel: string;
  readonly latestPapanisasiLabel: string;
  readonly verifiedAt: string;
  readonly publishedAt: string;
  readonly createdAt: string;
}

export interface DistrictComprehensiveRow {
  readonly districtCode: string;
  readonly districtName: string;
  readonly total: number;
  readonly masjidCount: number;
  readonly mushollaCount: number;
  readonly verifiedCount: number;
  readonly pendingCount: number;
  readonly revisionCount: number;
  readonly draftCount: number;
  readonly rejectedCount: number;
  readonly publishedCount: number;
  readonly tier1Count: number;
  readonly tier2Count: number;
  readonly tier3Count: number;
  readonly activeTakmirCount: number;
  readonly facilityCount: number;
  readonly activityYesCount: number;
  readonly avgCompletionPct: number;
}

export interface StatusDistributionRow {
  readonly category: string;
  readonly statusLabel: string;
  readonly count: number;
  readonly percentage: string;
}

export interface TakmirReportRow {
  readonly mosqueLtmnuCode: string;
  readonly mosqueName: string;
  readonly districtName: string;
  readonly fullName: string;
  readonly gender: string;
  readonly birthInfo: string;
  readonly lastEducation: string;
  readonly pesantrenEducation: string;
  readonly pesantrenName: string;
  readonly phone: string;
  readonly address: string;
  readonly primaryRole: string;
  readonly bidang: string;
  readonly additionalTasks: string;
  readonly competencies: string;
  readonly servicePeriod: string;
  readonly nuAmanahSummary: string;
  readonly isActive: string;
}

export interface FacilityReportRow {
  readonly mosqueLtmnuCode: string;
  readonly mosqueName: string;
  readonly mosqueTypeLabel: string;
  readonly districtName: string;
  readonly subDistrictName: string;
  readonly category: string;
  readonly name: string;
  readonly qty: number;
  readonly unit: string;
  readonly condition: string;
  readonly notes: string;
}

export interface ActivityReportRow {
  readonly mosqueLtmnuCode: string;
  readonly mosqueName: string;
  readonly districtName: string;
  readonly sectionCode: string;
  readonly sectionTitle: string;
  readonly questionCode: string;
  readonly questionLabel: string;
  readonly answerLabel: "Ya" | "Tidak";
  readonly notes: string;
}

export interface ExecutiveSummaryMetrics {
  readonly totalMosques: number;
  readonly masjidCount: number;
  readonly mushollaCount: number;
  readonly verifiedCount: number;
  readonly verifiedPct: number;
  readonly pendingCount: number;
  readonly revisionCount: number;
  readonly draftCount: number;
  readonly rejectedCount: number;
  readonly publishedCount: number;
  readonly publishedPct: number;
  readonly nuAffiliatedCount: number;
  readonly nuAffiliatedPct: number;
  readonly simasRegisteredCount: number;
  readonly tier1Count: number;
  readonly tier2Count: number;
  readonly tier3Count: number;
  readonly totalActiveTakmirs: number;
  readonly totalFacilities: number;
  readonly totalFacilityUnits: number;
  readonly totalActivitiesAnswered: number;
  readonly totalActivitiesActive: number;
  readonly totalDocuments: number;
  readonly avgCompletionPct: number;
  readonly districtCoveredCount: number;
}

export interface ComprehensiveReportPayload {
  readonly documentNumber: string;
  readonly reportScope: ReportScope;
  readonly reportTitle: string;
  readonly reportSubtitle: string;
  readonly includeAccountColumns: boolean;
  readonly includeRegionalRecap: boolean;
  readonly signerLeftTitle: string;
  readonly signerRightTitle: string;
  readonly generatedAtIso: string;
  readonly generatedAtDisplay: string;
  readonly generatedByName: string;
  readonly generatedByRole: string;
  readonly filterSummary: string;
  readonly executive: ExecutiveSummaryMetrics;
  readonly mosques: readonly DetailedMosqueReportRow[];
  readonly takmirs: readonly TakmirReportRow[];
  readonly facilities: readonly FacilityReportRow[];
  readonly activities: readonly ActivityReportRow[];
  readonly districts: readonly DistrictComprehensiveRow[];
  readonly statusBreakdown: readonly StatusDistributionRow[];
}
