import { Check, ClipboardList, PenLine } from "lucide-react";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { MasjidIcon } from "@/shared-ui/components/Icons";

interface AdminKpiGridProps {
    readonly metrics: AdminDashboardStatsDTO["metrics"];
}

export function AdminKpiGrid({ metrics }: AdminKpiGridProps) {
    const kpiItems = [
        {
            key: "totalMosques",
            label: "Total Masjid Terdaftar",
            value: metrics.totalMosques,
            subtitle: "Seluruh data masjid",
            iconBg: "bg-[#eaf5ef] text-[#16734f]",
            icon: <MasjidIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
        },
        {
            key: "pendingApproval",
            label: "Menunggu Persetujuan",
            value: metrics.pendingApprovalCount,
            subtitle: "Pendaftaran akun",
            iconBg: "bg-[#eff6ff] text-[#2563eb]",
            icon: <ClipboardList className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
        },
        {
            key: "verified",
            label: "Masjid Terverifikasi",
            value: metrics.verifiedCount,
            subtitle: "Status verifikasi",
            iconBg: "bg-[#ecfdf5] text-[#16a34a]",
            icon: <Check className="h-5 w-5" strokeWidth={2} aria-hidden="true" />,
        },
        {
            key: "notFilled",
            label: "Belum Mengisi",
            value: metrics.notFilledCount,
            subtitle: "Status pendataan",
            iconBg: "bg-[#fef2f2] text-[#dc2626]",
            icon: <PenLine className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />,
        },
    ] as const;

    return (
        <section
            aria-label="Ringkasan Metrik Utama"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
            {kpiItems.map((item) => (
                <div
                    key={item.key}
                    className="flex items-center gap-4 rounded-2xl border border-[#e2e8f0] bg-white p-4 shadow-xs"
                >
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                    >
                        {item.icon}
                    </div>
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wider text-[#64748b] uppercase">
                            {item.label}
                        </p>
                        <p className="tabular-nums mt-0.5 text-2xl font-bold text-[#064d36]">
                            {item.value}
                        </p>
                        <p className="text-xs text-[#64748b]">{item.subtitle}</p>
                    </div>
                </div>
            ))}
        </section>
    );
}