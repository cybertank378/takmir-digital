"use client";

import type { PublicationResponseDTO } from "@/modules/publication/domain/dto/PublicationResponseDTO";
import { PublicationHeroCard } from "@/sections/publication/atoms/PublicationHeroCard";

interface PublicationHeroViewProps {
    readonly items: readonly PublicationResponseDTO[];
    readonly totalCount: number;
    readonly isSuperAdmin: boolean;
}

export function PublicationHeroView({
    items,
    totalCount,
    isSuperAdmin,
}: PublicationHeroViewProps) {
    const pendingCount = items.filter(
        (item) => item.status === "MENUNGGU_PERSETUJUAN",
    ).length;
    const overdueCount = items.filter(
        (item) =>
            item.status === "MENUNGGU_PERSETUJUAN" && item.slaState === "OVERDUE",
    ).length;
    const approvedCount = items.filter(
        (item) => item.status === "DISETUJUI",
    ).length;

    return (
        <section
            aria-label="Ringkasan Pengajuan Publikasi"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            <PublicationHeroCard
                featured
                title={isSuperAdmin ? "Total Antrean Publikasi" : "Total Pengajuan Saya"}
                value={totalCount}
                subtitle="Seluruh laporan verifikasi lapangan LTMNU"
                icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                }
            />

            <PublicationHeroCard
                title="Menunggu Validasi"
                value={pendingCount}
                subtitle="Target penyelesaian maksimal 24 jam"
                icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                }
            />

            <PublicationHeroCard
                alert={overdueCount > 0}
                title="Melewati SLA 24 Jam"
                value={overdueCount}
                subtitle={
                    overdueCount > 0
                        ? "Perlu segera divalidasi oleh SuperAdmin"
                        : "Tidak ada antrean yang melewati batas 1 hari"
                }
                icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                }
            />

            <PublicationHeroCard
                title="Disetujui & Tayang"
                value={approvedCount}
                subtitle="Tampil aktif di direktori publik LTMNU"
                icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                }
            />
        </section>
    );
}