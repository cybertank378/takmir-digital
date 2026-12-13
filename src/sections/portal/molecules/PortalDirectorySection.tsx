"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useMemo, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import type {
    PublicDistrictRecapDTO,
    PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";

const INITIAL_DIRECTORY_LIMIT = 6;

interface PortalDirectorySectionProps {
    readonly visibleOnMobile: boolean;
    readonly directory: readonly PublicMosqueDTO[];
    readonly districtRecaps: readonly PublicDistrictRecapDTO[];
    readonly totalPublishedMosques: number;
    readonly totalPublishedMushollas: number;
    readonly onNavigate: (path: string) => void;
}

export function PortalDirectorySection({
    visibleOnMobile,
    directory,
    districtRecaps,
    totalPublishedMosques,
    totalPublishedMushollas,
    onNavigate,
}: PortalDirectorySectionProps) {
    const [search, setSearch] = useState("");
    const [districtFilter, setDistrictFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [showAllDirectory, setShowAllDirectory] = useState(false);

    const hasActiveFilters =
        search.trim() !== "" || districtFilter !== "ALL" || typeFilter !== "ALL";

    const filteredDirectory = useMemo(() => {
        const q = search.trim().toLowerCase();
        return directory.filter((item) => {
            if (districtFilter !== "ALL" && item.districtCode !== districtFilter) {
                return false;
            }
            if (typeFilter !== "ALL" && item.type !== typeFilter) {
                return false;
            }
            if (!q) return true;
            return (
                item.name.toLowerCase().includes(q) ||
                item.ltmnuCode.toLowerCase().includes(q) ||
                item.fullAddress.toLowerCase().includes(q) ||
                item.districtName.toLowerCase().includes(q) ||
                item.subDistrictName.toLowerCase().includes(q)
            );
        });
    }, [directory, districtFilter, search, typeFilter]);

    const visibleDirectory = useMemo(() => {
        if (showAllDirectory || hasActiveFilters) {
            return filteredDirectory;
        }
        return filteredDirectory.slice(0, INITIAL_DIRECTORY_LIMIT);
    }, [filteredDirectory, hasActiveFilters, showAllDirectory]);

    return (
        <section
            id="direktori"
            className={`space-y-4 ${visibleOnMobile ? "block" : "hidden md:block"}`}
        >
            <Card
                title="Direktori Masjid & Musholla Terverifikasi"
                subtitle={`Menampilkan ${visibleDirectory.length} dari ${filteredDirectory.length} masjid terpublikasi`}
            >
                {/* Quick Filter Chips khusus Mobile PWA */}
                <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 md:hidden">
                    {[
                        { value: "ALL", label: `Semua (${directory.length})` },
                        { value: "MASJID", label: `Masjid (${totalPublishedMosques})` },
                        {
                            value: "MUSHOLLA",
                            label: `Musholla (${totalPublishedMushollas})`,
                        },
                    ].map((chip) => {
                        const isActive = typeFilter === chip.value;
                        return (
                            <Button
                                key={chip.value}
                                type="button"
                                size="sm"
                                variant={isActive ? "filled" : "outline"}
                                color={isActive ? "primary" : "secondary"}
                                onClick={() => setTypeFilter(chip.value)}
                                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${isActive
                                        ? "bg-[#064d36] text-white shadow-xs hover:bg-[#16734f]"
                                        : "border-[#e2e8f0] bg-[#f4f7f5] text-[#172b24] hover:bg-[#eaf5ef]"
                                    }`}
                            >
                                {chip.label}
                            </Button>
                        );
                    })}
                </div>

                <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-medium text-[#172b24]">
                            Cari Masjid / Alamat
                        </span>
                        <SearchField
                            value={search}
                            onChange={setSearch}
                            placeholder="Nama masjid, kode LTMNU, kelurahan..."
                            debounce={200}
                            className="focus-within:border-[#064d36]"
                        />
                    </div>

                    <SelectField
                        label="Filter Kecamatan"
                        value={districtFilter}
                        onChange={(e) => setDistrictFilter(e.target.value)}
                        options={[
                            { value: "ALL", label: "Semua Kecamatan" },
                            ...districtRecaps.map((d) => ({
                                value: d.districtCode,
                                label: d.districtName,
                            })),
                        ]}
                    />

                    <div className="hidden md:block">
                        <SelectField
                            label="Jenis Tempat Ibadah"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            options={[
                                { value: "ALL", label: "Semua Jenis" },
                                { value: "MASJID", label: "Masjid" },
                                { value: "MUSHOLLA", label: "Musholla" },
                            ]}
                        />
                    </div>
                </div>

                {visibleDirectory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-[#e2e8f0] bg-[#f4f7f5]/60 px-4 py-12 text-center">
                        <p className="font-display text-sm font-semibold text-[#172b24]">
                            {hasActiveFilters
                                ? "Tidak ada masjid yang cocok dengan filter"
                                : "Belum ada masjid terpublikasi saat ini"}
                        </p>
                        <p className="max-w-md text-xs leading-relaxed text-[#64748b]">
                            {hasActiveFilters
                                ? "Coba ubah kata kunci pencarian atau reset filter kecamatan dan jenis tempat ibadah."
                                : "Pengurus masjid dapat mendaftarkan akun terlebih dahulu, melengkapi profil 5 tahap, dan mengajukan verifikasi ke Admin LTMNU."}
                        </p>
                        <div className="mt-1 flex flex-wrap justify-center gap-2">
                            {hasActiveFilters ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setSearch("");
                                        setDistrictFilter("ALL");
                                        setTypeFilter("ALL");
                                    }}
                                >
                                    Reset Filter
                                </Button>
                            ) : (
                                <Button
                                    type="button"
                                    variant="primary"
                                    onClick={() => onNavigate(APP_ROUTES.REGISTER)}
                                >
                                    Daftarkan Masjid Sekarang
                                </Button>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {visibleDirectory.map((mosque) => (
                                <div
                                    key={mosque.id}
                                    className="flex flex-col justify-between rounded-xl border border-[#e2e8f0] bg-white p-4 transition-colors hover:border-[#16734f]/40"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Badge
                                                variant={mosque.type === "MASJID" ? "active" : "info"}
                                            >
                                                {mosque.type}
                                            </Badge>
                                            <span className="truncate font-mono text-[11px] text-[#64748b] md:text-xs">
                                                {mosque.ltmnuCode}
                                            </span>
                                        </div>
                                        <h3 className="font-display text-base font-bold text-[#172b24]">
                                            {mosque.name}
                                        </h3>
                                        <p className="text-xs font-medium text-[#16734f]">
                                            Kec. {mosque.districtName} · Kel. {mosque.subDistrictName}
                                        </p>
                                        <p className="text-xs leading-relaxed text-[#64748b]">
                                            {mosque.fullAddress}
                                        </p>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between border-t border-[#e2e8f0] pt-3 text-xs tabular-nums text-[#64748b]">
                                        <span>{mosque.typology ?? "Tipologi Umum"}</span>
                                        <span>
                                            {mosque.capacity
                                                ? `${mosque.capacity} jamaah`
                                                : "Kapasitas -"}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {!hasActiveFilters &&
                            filteredDirectory.length > INITIAL_DIRECTORY_LIMIT ? (
                            <div className="mt-6 flex justify-center">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowAllDirectory((prev) => !prev)}
                                    leftIcon={
                                        showAllDirectory ? (
                                            <ChevronUp className="h-4 w-4" strokeWidth={1.75} />
                                        ) : (
                                            <ChevronDown className="h-4 w-4" strokeWidth={1.75} />
                                        )
                                    }
                                >
                                    {showAllDirectory
                                        ? "Ringkas Direktori"
                                        : `Tampilkan Semua (${filteredDirectory.length} Masjid)`}
                                </Button>
                            </div>
                        ) : null}
                    </>
                )}
            </Card>
        </section>
    );
}