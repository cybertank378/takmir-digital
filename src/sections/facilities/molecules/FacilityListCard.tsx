"use client";

import { Pencil, Search, Trash2 } from "lucide-react";
import { useMemo } from "react";
import type { FacilityDTO } from "@/modules/facilities/domain/types/FacilityTypes";
import { Button } from "@/shared-ui/components/Button";
import { SelectField } from "@/shared-ui/components/SelectField";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";
import TextField from "@/shared-ui/components/TextField";

interface FacilityListCardProps {
  readonly totalItemsCount: number;
  readonly filteredItems: readonly FacilityDTO[];
  readonly categories: readonly string[];
  readonly unitOptions: readonly { readonly value: string; readonly label: string }[];
  readonly selectedCategory: string;
  readonly selectedUnit: string;
  readonly search: string;
  readonly onSelectCategory: (category: string) => void;
  readonly onSelectUnit: (unit: string) => void;
  readonly onSearchChange: (search: string) => void;
  readonly onEdit: (item: FacilityDTO) => void;
  readonly onDelete: (item: FacilityDTO) => void;
}

export function FacilityListCard({
  totalItemsCount,
  filteredItems,
  categories,
  unitOptions,
  selectedCategory,
  selectedUnit,
  search,
  onSelectCategory,
  onSelectUnit,
  onSearchChange,
  onEdit,
  onDelete,
}: FacilityListCardProps) {
  const categoryTabItems: readonly TabItem<string>[] = useMemo(
    () => [
      { value: "", label: "Semua Fasilitas" },
      ...categories.map((cat) => ({ value: cat, label: cat })),
    ],
    [categories],
  );

  return (
    <div className="mt-4">
      <div className="mb-3">
        <h2 className="text-lg font-bold text-[#172b24]">Daftar Fasilitas Masjid</h2>
        <p className="text-sm text-[#64748b]">Daftar fasilitas terdaftar pada masjid ini.</p>
      </div>

      <div className="mb-3">
        <Tabs
          items={categoryTabItems}
          value={selectedCategory}
          onChange={onSelectCategory}
          variant="soft"
          ariaLabel="Filter daftar fasilitas"
        />
      </div>

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <TextField
            label="Cari Fasilitas"
            placeholder="Cari nama fasilitas..."
            leftIcon={Search}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <SelectField
          label="Filter Satuan"
          value={selectedUnit}
          onChange={(e) => onSelectUnit(e.target.value)}
          options={[{ value: "", label: "Semua Satuan" }, ...unitOptions]}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
        {filteredItems.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#64748b]">
            {totalItemsCount === 0
              ? 'Belum ada data fasilitas. Klik "Inisialisasi 56 Fasilitas Bawaan" atau isi formulir di atas.'
              : "Belum ada fasilitas pada kategori atau filter ini."}
          </p>
        ) : (
          <div className="divide-y divide-[#e2e8f0]">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1">
                  <div className="font-bold text-[#172b24]">{item.name}</div>
                  <div className="text-xs text-[#64748b]">
                    {item.category} · Satuan: {item.unit}
                  </div>
                </div>
                <div className="tabular-nums min-w-[90px] text-right text-sm font-bold text-[#145b40]">
                  {item.qty} {item.unit}
                </div>
                <div className="flex w-full shrink-0 justify-end gap-2 sm:w-auto">
                  <Button
                    type="button"
                    variant="label"
                    color="secondary"
                    onClick={() => onEdit(item)}
                    leftIcon={Pencil}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="filled"
                    color="error"
                    onClick={() => onDelete(item)}
                    leftIcon={Trash2}
                  >
                    Hapus
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
