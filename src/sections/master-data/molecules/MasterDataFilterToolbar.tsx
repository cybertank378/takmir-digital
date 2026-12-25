"use client";

import { RotateCcw } from "lucide-react";
import type {
  ActivitySectionCode,
  MasterDataEntity,
  MasterDataStatusFilter,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import Button from "@/shared-ui/components/Button";
import { Chip } from "@/shared-ui/components/Chip";
import FilterBar from "@/shared-ui/components/FilterBar";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";
import ToggleGroup from "@/shared-ui/components/ToggleGroup";

const STATUS_TOGGLE_OPTIONS: readonly {
  readonly label: string;
  readonly value: MasterDataStatusFilter;
}[] = [
  { label: "Semua", value: "all" },
  { label: "Aktif", value: "active" },
  { label: "Nonaktif", value: "inactive" },
];

const REGION_TYPE_OPTIONS: readonly {
  readonly label: string;
  readonly value: RegionType;
}[] = [
  { label: "Kecamatan", value: "DISTRICT" },
  { label: "Kelurahan", value: "SUB_DISTRICT" },
];

interface MasterDataFilterToolbarProps {
  readonly activeEntity: MasterDataEntity;
  readonly total: number;
  readonly search: string;
  readonly statusFilter: MasterDataStatusFilter;
  readonly regionType: RegionType;
  readonly districtCodeFilter: string;
  readonly categoryFilter: string;
  readonly sectionCode: ActivitySectionCode | "";
  readonly referenceTypeFilter: string;
  readonly districts: readonly { readonly code: string; readonly name: string }[];
  readonly categories: readonly string[];
  readonly referenceTypes: readonly string[];
  readonly hasActiveFilters: boolean;
  readonly onSearchChange: (val: string) => void;
  readonly onStatusChange: (val: MasterDataStatusFilter) => void;
  readonly onRegionTypeChange: (val: RegionType) => void;
  readonly onDistrictCodeChange: (val: string) => void;
  readonly onCategoryChange: (val: string) => void;
  readonly onSectionCodeChange: (val: ActivitySectionCode | "") => void;
  readonly onReferenceTypeChange: (val: string) => void;
  readonly onResetFilters: () => void;
}

export function MasterDataFilterToolbar({
  activeEntity,
  total,
  search,
  statusFilter,
  regionType,
  districtCodeFilter,
  categoryFilter,
  sectionCode,
  referenceTypeFilter,
  districts,
  categories,
  referenceTypes,
  hasActiveFilters,
  onSearchChange,
  onStatusChange,
  onRegionTypeChange,
  onDistrictCodeChange,
  onCategoryChange,
  onSectionCodeChange,
  onReferenceTypeChange,
  onResetFilters,
}: MasterDataFilterToolbarProps) {
  return (
    <>
      <FilterBar resultCount={total}>
        <div className="min-w-[240px] flex-1">
          <SearchField
            placeholder="Cari kode atau nama..."
            value={search}
            onChange={onSearchChange}
          />
        </div>

        <ToggleGroup
          ariaLabel="Filter status data"
          options={STATUS_TOGGLE_OPTIONS}
          value={statusFilter}
          onChange={onStatusChange}
        />

        {activeEntity === "regions" ? (
          <ToggleGroup
            ariaLabel="Jenis wilayah"
            options={REGION_TYPE_OPTIONS}
            value={regionType}
            onChange={onRegionTypeChange}
          />
        ) : null}

        {activeEntity === "regions" && regionType === "SUB_DISTRICT" ? (
          <div className="min-w-[200px]">
            <SelectField
              aria-label="Filter kecamatan"
              value={districtCodeFilter}
              onChange={(e) => onDistrictCodeChange(e.target.value)}
              options={[
                { value: "", label: "Semua Kecamatan" },
                ...districts.map((d) => ({ value: d.code, label: d.name })),
              ]}
            />
          </div>
        ) : null}

        {activeEntity === "facility-masters" ? (
          <div className="min-w-[200px]">
            <SelectField
              aria-label="Filter kategori fasilitas"
              value={categoryFilter}
              onChange={(e) => onCategoryChange(e.target.value)}
              options={[
                { value: "", label: "Semua Kategori" },
                ...categories.map((cat) => ({ value: cat, label: cat })),
              ]}
            />
          </div>
        ) : null}

        {activeEntity === "activity-indicators" ? (
          <div className="min-w-[200px]">
            <SelectField
              aria-label="Filter bidang"
              value={sectionCode}
              onChange={(e) => onSectionCodeChange(e.target.value as ActivitySectionCode | "")}
              options={[
                { value: "", label: "Semua Bidang (A–G)" },
                { value: "A", label: "Bidang A" },
                { value: "B", label: "Bidang B" },
                { value: "C", label: "Bidang C" },
                { value: "D", label: "Bidang D" },
                { value: "E", label: "Bidang E" },
                { value: "F", label: "Bidang F" },
                { value: "G", label: "Bidang G" },
              ]}
            />
          </div>
        ) : null}

        {activeEntity === "references" ? (
          <div className="min-w-[220px]">
            <SelectField
              aria-label="Filter tipe referensi"
              value={referenceTypeFilter}
              onChange={(e) => onReferenceTypeChange(e.target.value)}
              options={[
                { value: "", label: "Semua Tipe Referensi" },
                ...referenceTypes.map((type) => ({ value: type, label: type })),
              ]}
            />
          </div>
        ) : null}
      </FilterBar>

      {hasActiveFilters ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {search.trim() ? (
            <Chip variant="soft" size="sm">
              Pencarian: {search.trim()}
            </Chip>
          ) : null}
          {statusFilter !== "all" ? (
            <Chip variant="soft" size="sm">
              Status: {statusFilter === "active" ? "Aktif" : "Nonaktif"}
            </Chip>
          ) : null}
          {districtCodeFilter ? (
            <Chip variant="soft" size="sm">
              Kecamatan:{" "}
              {districts.find((d) => d.code === districtCodeFilter)?.name ?? districtCodeFilter}
            </Chip>
          ) : null}
          {categoryFilter ? (
            <Chip variant="soft" size="sm">
              Kategori: {categoryFilter}
            </Chip>
          ) : null}
          {sectionCode ? (
            <Chip variant="soft" size="sm">
              Bidang: {sectionCode}
            </Chip>
          ) : null}
          {referenceTypeFilter ? (
            <Chip variant="soft" size="sm">
              Tipe: {referenceTypeFilter}
            </Chip>
          ) : null}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            color="secondary"
            leftIcon={RotateCcw}
            onClick={onResetFilters}
          >
            Reset Filter
          </Button>
        </div>
      ) : null}
    </>
  );
}
