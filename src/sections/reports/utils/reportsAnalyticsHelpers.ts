import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";

export const PENDING_VERIFICATION_STATUSES = new Set<string>([
    "DIAJUKAN",
    "DALAM_PEMERIKSAAN",
    "DIREKOMENDASIKAN",
]);

export interface ReportsSummaryStats {
    readonly total: number;
    readonly verified: number;
    readonly pending: number;
    readonly revision: number;
    readonly draftOrEmpty: number;
    readonly rejected: number;
    readonly nuAffiliated: number;
    readonly nuPct: number;
    readonly masjidCount: number;
    readonly mushollaCount: number;
    readonly verifiedPct: number;
    readonly pendingPct: number;
    readonly revisionPct: number;
}

export interface RadarStatusPoint {
    readonly status: string;
    readonly count: number;
}

export interface DistrictStatRow {
    readonly districtName: string;
    readonly total: number;
    readonly verified: number;
    readonly pending: number;
    readonly revision: number;
}

export interface MonthlyGrowthPoint {
    readonly sortKey: string;
    readonly label: string;
    readonly count: number;
}

const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
});

function toPercentage(count: number, total: number): number {
    return total > 0 ? Math.round((count / total) * 100) : 0;
}

export function buildReportsSummary(mosques: readonly AdminMosqueSummaryDTO[]): ReportsSummaryStats {
    const total = mosques.length;
    let verified = 0;
    let pending = 0;
    let revision = 0;
    let draftOrEmpty = 0;
    let rejected = 0;
    let nuAffiliated = 0;
    let masjidCount = 0;
    let mushollaCount = 0;

    for (const m of mosques) {
        if (m.verificationStatus === "TERVERIFIKASI") verified += 1;
        else if (PENDING_VERIFICATION_STATUSES.has(m.verificationStatus)) pending += 1;
        else if (m.verificationStatus === "PERLU_REVISI") revision += 1;
        else if (m.verificationStatus === "DITOLAK") rejected += 1;
        else if (m.verificationStatus === "DRAFT" || m.verificationStatus === "BELUM_MENGISI") {
            draftOrEmpty += 1;
        }

        if (Boolean(m.keNuanIdentity?.trim())) nuAffiliated += 1;
        if (m.type === "MASJID") masjidCount += 1;
        else if (m.type === "MUSHOLLA") mushollaCount += 1;
    }

    return {
        total,
        verified,
        pending,
        revision,
        draftOrEmpty,
        rejected,
        nuAffiliated,
        nuPct: toPercentage(nuAffiliated, total),
        masjidCount,
        mushollaCount,
        verifiedPct: toPercentage(verified, total),
        pendingPct: toPercentage(pending, total),
        revisionPct: toPercentage(revision, total),
    };
}

export function buildRadarStatusData(summary: ReportsSummaryStats): readonly RadarStatusPoint[] {
    return [
        { status: "Terverifikasi", count: summary.verified },
        { status: "Menunggu", count: summary.pending },
        { status: "Perlu Perbaikan", count: summary.revision },
        { status: "Draf / Belum", count: summary.draftOrEmpty },
        { status: "Ditolak", count: summary.rejected },
    ];
}

export function buildDistrictStats(
    mosques: readonly AdminMosqueSummaryDTO[],
): readonly DistrictStatRow[] {
    const map = new Map<
        string,
        { total: number; verified: number; pending: number; revision: number }
    >();

    for (const m of mosques) {
        const current = map.get(m.districtName) ?? {
            total: 0,
            verified: 0,
            pending: 0,
            revision: 0,
        };
        current.total += 1;
        if (m.verificationStatus === "TERVERIFIKASI") current.verified += 1;
        else if (PENDING_VERIFICATION_STATUSES.has(m.verificationStatus)) current.pending += 1;
        else if (m.verificationStatus === "PERLU_REVISI") current.revision += 1;
        map.set(m.districtName, current);
    }

    return [...map.entries()]
        .map(([districtName, counts]) => ({ districtName, ...counts }))
        .sort((a, b) => b.total - a.total);
}

export function buildMonthlyGrowth(
    mosques: readonly AdminMosqueSummaryDTO[],
): readonly MonthlyGrowthPoint[] {
    const monthMap = new Map<string, { label: string; sortKey: string; count: number }>();

    for (const m of mosques) {
        const rawDate = m.createdAt ?? m.updatedAt;
        const date = rawDate instanceof Date ? rawDate : new Date(rawDate);
        if (Number.isNaN(date.getTime())) continue;

        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const sortKey = `${year}-${month}`;
        const label = MONTH_YEAR_FORMATTER.format(date);

        const existing = monthMap.get(sortKey);
        if (existing) {
            existing.count += 1;
        } else {
            monthMap.set(sortKey, { label, sortKey, count: 1 });
        }
    }

    return [...monthMap.values()].sort((a, b) => a.sortKey.localeCompare(b.sortKey)).slice(-6);
}

export function buildStatusRecapRows(
    mosques: readonly AdminMosqueSummaryDTO[],
    total: number,
): readonly (readonly [string, number, string])[] {
    const map = new Map<string, number>();
    for (const m of mosques) {
        map.set(m.verificationStatus, (map.get(m.verificationStatus) ?? 0) + 1);
    }
    return [...map.entries()].map(([status, count]) => [
        status,
        count,
        `${toPercentage(count, total)}%`,
    ]);
}

function escapeCsvCell(value: string | number | null | undefined): string {
    const raw = value === null || value === undefined ? "" : String(value);
    if (raw.includes(",") || raw.includes('"') || raw.includes("\n") || raw.includes("\r")) {
        return `"${raw.replaceAll('"', '""')}"`;
    }
    return raw;
}

export function downloadCsv(
    filename: string,
    headers: readonly string[],
    rows: readonly (readonly (string | number | null | undefined)[])[],
): void {
    const lines = [
        headers.map(escapeCsvCell).join(","),
        ...rows.map((row) => row.map(escapeCsvCell).join(",")),
    ];
    const blob = new Blob([`\uFEFF${lines.join("\r\n")}`], {
        type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
}