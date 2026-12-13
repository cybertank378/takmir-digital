"use client";

import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
    formatDateShort,
    getStatusPill,
    type VerificationStatusFilterValue,
} from "@/sections/verifications/utils/verificationsHelpers";
import { Button } from "@/shared-ui/components/Button";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";

interface VerificationListPanelProps {
    readonly mosques: readonly AdminMosqueSummaryDTO[];
    readonly districtOptions: readonly string[];
    readonly selectedId: string | null;
    readonly search: string;
    readonly districtFilter: string;
    readonly statusFilter: VerificationStatusFilterValue;
    readonly onSearchChange: (value: string) => void;
    readonly onDistrictFilterChange: (value: string) => void;
    readonly onStatusFilterChange: (value: VerificationStatusFilterValue) => void;
    readonly onSelectMosque: (id: string) => void;
}

export function VerificationListPanel({
    mosques,
    districtOptions,
    selectedId,
    search,
    districtFilter,
    statusFilter,
    onSearchChange,
    onDistrictFilterChange,
    onStatusFilterChange,
    onSelectMosque,
}: VerificationListPanelProps) {
    return (
        <section className="flex flex-col rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-5">
            <h2 className="text-base font-bold text-[#172b24]">Daftar Pendaftaran Masjid</h2>

            <div className="mt-3 flex flex-col gap-2.5">
                <SearchField
                    placeholder="Cari nama masjid atau ID..."
                    value={search}
                    onChange={onSearchChange}
                    size="sm"
                    className="w-full"
                />

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <SelectField
                        aria-label="Filter kecamatan pendaftaran"
                        size="sm"
                        value={districtFilter}
                        onChange={(e) => onDistrictFilterChange(e.target.value)}
                        options={[
                            { value: "ALL", label: "Semua Kecamatan" },
                            ...districtOptions.map((district) => ({
                                value: district,
                                label: district,
                            })),
                        ]}
                    />

                    <SelectField
                        aria-label="Filter status pendaftaran"
                        size="sm"
                        value={statusFilter}
                        onChange={(e) => onStatusFilterChange(e.target.value as VerificationStatusFilterValue)}
                        options={[
                            { value: "BELUM_TERVERIFIKASI", label: "Belum Terverifikasi" },
                            { value: "MENUNGGU_VERIFIKASI", label: "Menunggu Verifikasi" },
                            { value: "PERLU_REVISI", label: "Perlu Perbaikan" },
                            { value: "DITOLAK", label: "Ditolak" },
                            { value: "TERVERIFIKASI", label: "Terverifikasi" },
                            { value: "ALL", label: "Semua Status" },
                        ]}
                    />
                </div>
            </div>

            <div className="mt-4 max-h-[520px] flex-1 space-y-2.5 overflow-y-auto pr-1">
                {mosques.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-[#e2e8f0] p-6 text-center text-sm text-[#64748b]">
                        Tidak ada pendaftaran masjid yang sesuai filter.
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
                                    {mosque.districtName} · {formatDateShort(mosque.updatedAt)}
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

            <p className="mt-3 text-[11px] text-[#64748b]">Pilih pendaftaran untuk melihat detail</p>
        </section>
    );
}