"use client";

import { X } from "lucide-react";
import { VerificationStatus } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
    formatDateShort,
    getStatusPill,
    type StatusFilterValue,
} from "@/sections/approvals/utils/approvalsHelpers";
import { Button } from "@/shared-ui/components/Button";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";

interface ApprovalsListPanelProps {
    readonly mosques: readonly AdminMosqueSummaryDTO[];
    readonly selectedId: string | null;
    readonly search: string;
    readonly statusFilter: StatusFilterValue;
    readonly districtFilter: string | null;
    readonly onSearchChange: (value: string) => void;
    readonly onStatusFilterChange: (value: StatusFilterValue) => void;
    readonly onClearDistrictFilter: () => void;
    readonly onSelectMosque: (id: string) => void;
}

export function ApprovalsListPanel({
    mosques,
    selectedId,
    search,
    statusFilter,
    districtFilter,
    onSearchChange,
    onStatusFilterChange,
    onClearDistrictFilter,
    onSelectMosque,
}: ApprovalsListPanelProps) {
    return (
        <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-bold text-[#172b24]">Daftar Pengajuan Verifikasi</h2>
                {districtFilter ? (
                    <Button
                        variant="label"
                        color="primary"
                        size="sm"
                        rightIcon={X}
                        onClick={onClearDistrictFilter}
                        className="text-[11px]"
                    >
                        Kec. {districtFilter}
                    </Button>
                ) : null}
            </div>

            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                <SearchField
                    placeholder="Cari nama masjid atau ID..."
                    value={search}
                    onChange={onSearchChange}
                    size="sm"
                    className="flex-1"
                />
                <SelectField
                    aria-label="Filter status verifikasi"
                    size="sm"
                    value={statusFilter}
                    onChange={(e) => onStatusFilterChange(e.target.value as StatusFilterValue)}
                    options={[
                        { value: "BELUM_TERVERIFIKASI", label: "Belum Terverifikasi" },
                        { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Persetujuan" },
                        { value: VerificationStatus.DIREKOMENDASIKAN, label: "Siap Disahkan" },
                        { value: VerificationStatus.PERLU_REVISI, label: "Perlu Perbaikan" },
                        { value: VerificationStatus.DITOLAK, label: "Ditolak" },
                        { value: VerificationStatus.TERVERIFIKASI, label: "Terverifikasi" },
                        { value: "ALL", label: "Semua Status" },
                    ]}
                />
            </div>

            <div className="mt-4 max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                {mosques.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#e2e8f0] p-6 text-center text-sm text-[#64748b]">
                        Tidak ada pengajuan masjid yang sesuai filter.
                    </div>
                ) : (
                    mosques.map((mosque) => {
                        const isActive = selectedId === mosque.id;
                        const pill = getStatusPill(mosque.verificationStatus);
                        return (
                            <Button
                                key={mosque.id}
                                type="button"
                                variant="ghost"
                                color="secondary"
                                fullWidth
                                onClick={() => onSelectMosque(mosque.id)}
                                className={`h-auto flex-col items-start justify-start gap-0 whitespace-normal rounded-xl border p-3.5 text-left ${isActive
                                        ? "border-[#16734f] bg-[#eef8f2] hover:bg-[#eef8f2]"
                                        : "border-[#e2e8f0] bg-white hover:bg-[#f8fafc]"
                                    }`}
                            >
                                <p className="w-full truncate text-sm font-bold text-[#172b24]">
                                    {mosque.ltmnuCode} · {mosque.name}
                                </p>
                                <p className="mt-0.5 text-xs font-normal text-[#64748b]">
                                    Kec. {mosque.districtName} · {formatDateShort(mosque.updatedAt)}
                                </p>
                                <div className="mt-2">
                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${pill.className}`}
                                    >
                                        {pill.label}
                                    </span>
                                </div>
                            </Button>
                        );
                    })
                )}
            </div>
        </section>
    );
}