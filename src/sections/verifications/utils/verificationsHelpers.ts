export type DetailTabKey =
    | "identity"
    | "affiliation"
    | "typology"
    | "location"
    | "history"
    | "documentation";

export type VerificationStatusFilterValue =
    | "BELUM_TERVERIFIKASI"
    | "MENUNGGU_VERIFIKASI"
    | "PERLU_REVISI"
    | "DITOLAK"
    | "TERVERIFIKASI"
    | "ALL";

export interface VerificationKpiStats {
    readonly total: number;
    readonly waiting: number;
    readonly verified: number;
    readonly revision: number;
}

export const DETAIL_TABS: readonly { readonly key: DetailTabKey; readonly label: string }[] = [
    { key: "identity", label: "Identitas & Registrasi" },
    { key: "affiliation", label: "Afiliasi & Ke-NU-an" },
    { key: "typology", label: "Tipologi & Karakteristik" },
    { key: "location", label: "Lokasi & Kontak" },
    { key: "history", label: "Sejarah & Kepemilikan" },
    { key: "documentation", label: "Dokumentasi" },
];

export const WAITING_STATUSES = new Set<string>([
    "DIAJUKAN",
    "DALAM_PEMERIKSAAN",
    "DIREKOMENDASIKAN",
]);

export function getStatusPill(status: string): {
    readonly label: string;
    readonly className: string;
} {
    switch (status) {
        case "TERVERIFIKASI":
            return {
                label: "Terverifikasi",
                className: "bg-[#eaf5ef] text-[#16734f] border border-[#bbf7d0]",
            };
        case "DIREKOMENDASIKAN":
            return {
                label: "Direkomendasikan",
                className: "bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]",
            };
        case "DIAJUKAN":
        case "DALAM_PEMERIKSAAN":
            return {
                label: "Menunggu Verifikasi",
                className: "bg-[#fef3c7] text-[#92400e] border border-[#fde68a]",
            };
        case "PERLU_REVISI":
            return {
                label: "Perlu Perbaikan",
                className: "bg-[#fee2e2] text-[#b91c1c] border border-[#fecaca]",
            };
        case "DITOLAK":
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