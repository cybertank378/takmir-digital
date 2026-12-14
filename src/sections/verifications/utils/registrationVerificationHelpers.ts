export function getRegistrationStatusBadge(status: string): {
    readonly label: string;
    readonly variant: "active" | "warning" | "neutral" | "danger" | "info";
} {
    switch (status) {
        case "AKTIF":
            return { label: "Aktif", variant: "active" };
        case "DITOLAK":
            return { label: "Ditolak", variant: "danger" };
        case "MENUNGGU_PERSETUJUAN":
            return { label: "Menunggu Verifikasi", variant: "warning" };
        default:
            return { label: status.replaceAll("_", " "), variant: "neutral" };
    }
}

export function buildRegistrationPageNumbers(current: number, totalPages: number): number[] {
    const maxVisible = 5;
    const half = Math.floor(maxVisible / 2);
    let start = Math.max(1, current - half);
    const end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start + 1 < maxVisible) {
        start = Math.max(1, end - maxVisible + 1);
    }
    const pages: number[] = [];
    for (let i = start; i <= end; i += 1) {
        pages.push(i);
    }
    return pages;
}