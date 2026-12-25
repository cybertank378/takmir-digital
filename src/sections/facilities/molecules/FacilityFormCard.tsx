"use client";

import type { RefObject, SubmitEvent } from "react";
import { Button } from "@/shared-ui/components/Button";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

interface FacilityFormCardProps {
  readonly formRef: RefObject<HTMLFormElement | null>;
  readonly isEditing: boolean;
  readonly isBusy: boolean;
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: string;
  readonly categories: readonly string[];
  readonly unitOptions: readonly { readonly value: string; readonly label: string }[];
  readonly onCategoryChange: (value: string) => void;
  readonly onNameChange: (value: string) => void;
  readonly onUnitChange: (value: string) => void;
  readonly onQtyChange: (value: string) => void;
  readonly onCancelEdit: () => void;
  readonly onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function FacilityFormCard({
  formRef,
  isEditing,
  isBusy,
  category,
  name,
  unit,
  qty,
  categories,
  unitOptions,
  onCategoryChange,
  onNameChange,
  onUnitChange,
  onQtyChange,
  onCancelEdit,
  onSubmit,
}: FacilityFormCardProps) {
  return (
    <form ref={formRef} onSubmit={onSubmit} className="scroll-mt-6">
      <div className="mb-4">
        <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
          FORMULIR PENDATAAN
        </span>
        <h2 className="text-lg font-bold text-[#172b24]">
          {isEditing ? "Edit Data Fasilitas" : "Data Fasilitas"}
        </h2>
        <p className="mt-1 text-sm text-[#64748b]">
          Isi data fasilitas masjid. Data yang sudah diinput akan ditampilkan pada daftar di bagian
          bawah.
        </p>
      </div>

      <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
        <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">A. Identitas Fasilitas</h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="Kategori Fasilitas"
            required
            placeholder="Pilih kategori"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            options={categories.map((c) => ({ value: c, label: c }))}
          />
          <TextField
            label="Nama Fasilitas"
            required
            placeholder="Contoh: Lemari penyimpanan"
            value={name}
            onChange={(e) => onNameChange(e.target.value)}
          />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField
            label="Satuan"
            required
            placeholder="Pilih satuan"
            value={unit}
            onChange={(e) => onUnitChange(e.target.value)}
            options={unitOptions}
          />
          <TextField
            label="Jumlah"
            type="number"
            required
            min={0}
            step={1}
            value={qty}
            onChange={(e) => onQtyChange(e.target.value)}
            helperText="Isi 0 apabila fasilitas belum tersedia."
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
        <span className="text-xs text-[#64748b]">Kolom bertanda * wajib diisi.</span>
        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <Button type="button" variant="label" color="secondary" onClick={onCancelEdit}>
              Batal
            </Button>
          ) : null}
          <Button type="submit" loading={isBusy}>
            {isEditing ? "Simpan Perubahan" : "Simpan Data Fasilitas"}
          </Button>
        </div>
      </div>
    </form>
  );
}
