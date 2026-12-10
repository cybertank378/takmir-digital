"use client";

import { Download, FileSpreadsheet, Printer } from "lucide-react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
    buildStatusRecapRows,
    type DistrictStatRow,
    downloadCsv,
} from "@/sections/reports/utils/reportsAnalyticsHelpers";
import Button from "@/shared-ui/components/Button";

interface ReportsExportCardProps {
    readonly mosques: readonly AdminMosqueSummaryDTO[];
    readonly districtStats: readonly DistrictStatRow[];
    readonly totalMosques: number;
}

export function ReportsExportCard({
    mosques,
    districtStats,
    totalMosques,
}: ReportsExportCardProps) {
    const handleExportMosques = () => {
        downloadCsv(
            "laporan-data-masjid-ltmnu.csv",
            [
                "ID LTMNU",
                "Nama Masjid/Musholla",
                "Jenis",
                "Kecamatan",
                "Kelurahan",
                "Status Verifikasi",
                "Status Publikasi",
                "Kelengkapan (%)",
            ],
            mosques.map((m) => [
                m.ltmnuCode,
                m.name,
                m.type,
                m.districtName,
                m.subDistrictName,
                m.verificationStatus,
                m.publicationStatus,
                m.completionPercentage,
            ]),
        );
    };

    const handleExportByDistrict = () => {
        downloadCsv(
            "rekap-per-kecamatan-ltmnu.csv",
            ["Kecamatan", "Total Masjid", "Terverifikasi", "Menunggu Verifikasi", "Perlu Perbaikan"],
            districtStats.map((d) => [d.districtName, d.total, d.verified, d.pending, d.revision]),
        );
    };

    const handleExportByStatus = () => {
        downloadCsv(
            "rekap-status-pendaftaran-ltmnu.csv",
            ["Status Verifikasi", "Jumlah", "Persentase"],
            buildStatusRecapRows(mosques, totalMosques),
        );
    };

    const handlePrintPdf = () => {
        window.print();
    };

    const exportItems = [
        {
            key: "mosques",
            title: "Laporan Data Masjid",
            subtitle: "CSV / Excel",
            icon: Download,
            onClick: handleExportMosques,
        },
        {
            key: "district",
            title: "Rekap per Kecamatan",
            subtitle: "CSV / Excel",
            icon: FileSpreadsheet,
            onClick: handleExportByDistrict,
        },
        {
            key: "status",
            title: "Rekap Status Pendaftaran",
            subtitle: "CSV / Excel",
            icon: FileSpreadsheet,
            onClick: handleExportByStatus,
        },
    ] as const;

    return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs print:hidden">
            <div>
                <h2 className="text-base font-bold text-[#172b24]">Laporan Data Masjid</h2>
                <p className="mt-0.5 text-xs text-[#64748b]">
                    Unduh rekapitulasi data masjid sesuai kebutuhan dalam format CSV/Excel atau cetak PDF.
                </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {exportItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Button
                            key={item.key}
                            type="button"
                            variant="secondary"
                            fullWidth
                            onClick={item.onClick}
                            className="h-auto flex-col gap-1 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-4 text-center hover:border-[#16734f] hover:bg-[#eaf5ef]"
                        >
                            <Icon className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
                            <span className="text-xs font-bold text-[#172b24]">{item.title}</span>
                            <span className="text-[11px] font-normal text-[#64748b]">{item.subtitle}</span>
                        </Button>
                    );
                })}
            </div>

            <div className="mt-4 flex justify-end">
                <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handlePrintPdf}
                    leftIcon={<Printer className="h-3.5 w-3.5" aria-hidden="true" />}
                    className="min-h-10 rounded-xl border border-[#e2e8f0] bg-white px-4 py-2 text-xs font-semibold text-[#172b24] hover:bg-[#f4f7f5]"
                >
                    Ekspor PDF
                </Button>
            </div>
        </section>
    );
}