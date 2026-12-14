import { DataCompletionStatus, VerificationStatus, WorshipPlaceType } from "@/libs/enums";

export type ApprovalDecision =
    | typeof VerificationStatus.TERVERIFIKASI
    | typeof VerificationStatus.PERLU_REVISI
    | typeof VerificationStatus.DITOLAK;

export type StatusFilterValue =
    | "BELUM_TERVERIFIKASI"
    | "MENUNGGU_PERSETUJUAN"
    | typeof VerificationStatus.DIREKOMENDASIKAN
    | ApprovalDecision
    | "ALL";

export interface DistrictRecapItem {
    readonly districtName: string;
    readonly total: number;
    readonly verified: number;
    readonly waiting: number;
    readonly attention: number;
}

export interface CompletionStatItem {
    readonly status: DataCompletionStatus;
    readonly label: string;
    readonly count: number;
    readonly percentage: number;
    readonly color: string;
}

export interface ApprovalKpiStats {
    readonly total: number;
    readonly waiting: number;
    readonly verified: number;
    readonly revision: number;
}

export const PENDING_STATUSES = new Set<VerificationStatus>([
    VerificationStatus.DIREKOMENDASIKAN,
    VerificationStatus.DALAM_PEMERIKSAAN,
    VerificationStatus.DIAJUKAN,
]);

export const ATTENTION_STATUSES = new Set<VerificationStatus>([
    VerificationStatus.PERLU_REVISI,
    VerificationStatus.DITOLAK,
]);

export function getStatusPill(status: VerificationStatus): {
    readonly label: string;
    readonly className: string;
} {
    switch (status) {
        case VerificationStatus.DIREKOMENDASIKAN:
            return {
                label: "Siap Disahkan",
                className: "bg-[#eaf5ef] text-[#064d36] border border-[#bbf7d0]",
            };
        case VerificationStatus.DALAM_PEMERIKSAAN:
        case VerificationStatus.DIAJUKAN:
            return {
                label: "Menunggu Persetujuan",
                className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
            };
        case VerificationStatus.TERVERIFIKASI:
            return {
                label: "Terverifikasi",
                className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
            };
        case VerificationStatus.PERLU_REVISI:
            return {
                label: "Perlu Perbaikan",
                className: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
            };
        case VerificationStatus.DITOLAK:
            return {
                label: "Ditolak",
                className: "bg-[#fee2e2] text-[#991b1b] border border-[#fecaca]",
            };
        default:
            return {
                label: status.replaceAll("_", " "),
                className: "bg-[#f1f5f9] text-[#475569] border border-[#e2e8f0]",
            };
    }
}

export function formatDateShort(raw: Date | string): string {
    const date = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(date.getTime())) {
        return "-";
    }
    return new Intl.DateTimeFormat("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
    }).format(date);
}

export function getWorshipPlaceLabel(type: WorshipPlaceType): string {
    return type === WorshipPlaceType.MUSHOLLA ? "Musholla" : "Masjid";
}

export function resolveCompletionStatus(percentage: number): DataCompletionStatus {
    if (percentage >= 100) return DataCompletionStatus.LENGKAP;
    if (percentage > 0) return DataCompletionStatus.DRAFT;
    return DataCompletionStatus.BELUM_MENGISI;
}

export function buildProfileUrl(ltmnuCode: string): string {
    const rawOrigin =
        process.env.NEXT_PUBLIC_APP_URL ||
        (typeof window !== "undefined" ? window.location.origin : "https://takmir.ltmnu.or.id");
    const origin = rawOrigin.replace(/\/+$/, "");
    return `${origin}/profil/${encodeURIComponent(ltmnuCode)}`;
}