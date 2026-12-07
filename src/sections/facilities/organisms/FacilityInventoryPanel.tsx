"use client";

import {
  Building2,
  CheckCircle2,
  LayoutGrid,
  ListPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { FACILITY_CATEGORIES } from "@/modules/facilities/domain/constants/defaultFacilities";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { useFacilitiesApi } from "@/modules/facilities/presentation/hooks/useFacilitiesApi";
import { Button } from "@/shared-ui/components/Button";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextInput } from "@/shared-ui/components/TextInput";

interface FacilityInventoryPanelProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly initialSummary: FacilitySummaryDTO;
  readonly initialItems: readonly FacilityDTO[];
}

const UNIT_OPTIONS = [
  { value: "Unit", label: "Unit" },
  { value: "Ruang", label: "Ruang" },
  { value: "Buah", label: "Buah" },
  { value: "Set", label: "Set" },
  { value: "Titik", label: "Titik" },
  { value: "Area", label: "Area" },
  { value: "Gulungan", label: "Gulungan" },
  { value: "Judul", label: "Judul" },
  { value: "Buku", label: "Buku" },
  { value: "Jaringan", label: "Jaringan" },
];

export function FacilityInventoryPanel({
  mosqueId,
  mosqueName,
  ltmnuCode,
  initialSummary,
  initialItems,
}: FacilityInventoryPanelProps) {
  const facilitiesApi = useFacilitiesApi();
  const formRef = useRef<HTMLFormElement>(null);

  const [summary, setSummary] = useState<FacilitySummaryDTO>(initialSummary);
  const [items, setItems] = useState<readonly FacilityDTO[]>(initialItems);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedUnit, setSelectedUnit] = useState<string>("");
  const [search, setSearch] = useState<string>("");
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  // Inline Form State
  const [editingItem, setEditingItem] = useState<FacilityDTO | null>(null);
  const [category, setCategory] = useState<string>("");
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [qty, setQty] = useState("0");

  // Delete Modal
  const [deletingItem, setDeletingItem] = useState<FacilityDTO | null>(null);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (selectedCategory && item.category !== selectedCategory) return false;
      if (selectedUnit && item.unit !== selectedUnit) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, selectedCategory, selectedUnit, search]);

  const reloadFacilities = async () => {
    const result = await facilitiesApi.listFacilities(mosqueId);
    if (result.ok) {
      setSummary(result.data.summary);
      setItems(result.data.items);
    }
  };

  const resetForm = () => {
    setEditingItem(null);
    setCategory("");
    setName("");
    setUnit("");
    setQty("0");
  };

  const handleStartAdd = () => {
    resetForm();
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEditItem = (item: FacilityDTO) => {
    setEditingItem(item);
    setCategory(item.category);
    setName(item.name);
    setUnit(item.unit);
    setQty(String(item.qty));
    setFeedback(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleInitializeDefaults = async () => {
    setIsBusy(true);
    setFeedback(null);
    try {
      const result = await facilitiesApi.initializeDefaults(mosqueId);
      if (result.ok) {
        await reloadFacilities();
        setFeedback({
          ok: true,
          text: `${result.data.insertedCount ?? 56} item fasilitas bawaan berhasil diinisialisasi.`,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleSaveFacility = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!category || !name.trim() || !unit) {
      setFeedback({
        ok: false,
        text: "Lengkapi kategori, nama fasilitas, dan satuan.",
      });
      return;
    }

    setIsBusy(true);
    setFeedback(null);

    try {
      const savedName = name.trim();
      const result = await facilitiesApi.upsertFacility(editingItem?.id ?? null, {
        mosqueId,
        category,
        name: savedName,
        unit,
        qty: Math.max(0, Number(qty) || 0),
        condition: editingItem?.condition ?? null,
        notes: editingItem?.notes ?? null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal menyimpan data fasilitas.",
        });
        return;
      }

      const wasEditing = Boolean(editingItem);
      resetForm();
      await reloadFacilities();
      setFeedback({
        ok: true,
        text: wasEditing
          ? `Perubahan fasilitas "${savedName}" berhasil disimpan.`
          : `Data fasilitas "${savedName}" berhasil ditambahkan.`,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsBusy(true);
    try {
      const target = deletingItem;
      const result = await facilitiesApi.deleteFacility(target.id);
      if (result.ok) {
        setDeletingItem(null);
        if (editingItem?.id === target.id) {
          resetForm();
        }
        await reloadFacilities();
        setFeedback({
          ok: true,
          text: `Fasilitas "${target.name}" telah dihapus.`,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Banner Identitas Masjid */}
      <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
          <Building2 className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-base font-bold text-[#172b24]">
            {mosqueName}
          </strong>
          <small className="text-xs text-[#64748b]">Data fasilitas dan inventaris masjid</small>
        </div>
        <span className="rounded-full bg-[#eaf5ef] px-3 py-1.5 text-xs font-bold text-[#16734f]">
          {ltmnuCode}
        </span>
      </div>

      {/* Ringkasan */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] p-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#eaf5ef] text-[#16734f]">
            <LayoutGrid className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div>
            <small className="block text-[11px] text-[#64748b]">Total jenis fasilitas</small>
            <strong className="tabular-nums text-xl font-bold text-[#172b24]">
              {summary.totalTypes}
            </strong>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-xl border border-[#e2e8f0] p-3.5">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#eaf5ef] text-[#16734f]">
            <CheckCircle2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </div>
          <div>
            <small className="block text-[11px] text-[#64748b]">
              Fasilitas tersedia (jumlah &gt; 0)
            </small>
            <strong className="tabular-nums text-xl font-bold text-[#172b24]">
              {summary.availableCount}
            </strong>
          </div>
        </div>
      </div>

      {/* Pintasan Aksi Atas */}
      <div className="flex flex-wrap justify-end gap-2">
        {items.length === 0 ? (
          <Button
            type="button"
            variant="secondary"
            isLoading={isBusy}
            onClick={handleInitializeDefaults}
            leftIcon={<ListPlus className="h-4 w-4" strokeWidth={1.75} />}
          >
            Inisialisasi 56 Fasilitas Bawaan
          </Button>
        ) : null}
        <Button
          type="button"
          onClick={handleStartAdd}
          leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
        >
          Tambah Data Fasilitas
        </Button>
      </div>

      {feedback ? (
        <div
          role="alert"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Formulir Pendataan Inline */}
      <form ref={formRef} onSubmit={handleSaveFacility} className="scroll-mt-6">
        <div className="mb-4">
          <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
            FORMULIR PENDATAAN
          </span>
          <h2 className="text-lg font-bold text-[#172b24]">
            {editingItem ? "Edit Data Fasilitas" : "Data Fasilitas"}
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            Isi data fasilitas masjid. Data yang sudah diinput akan ditampilkan pada daftar di
            bagian bawah.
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
              onChange={(e) => setCategory(e.target.value)}
              options={FACILITY_CATEGORIES.map((c) => ({ value: c, label: c }))}
            />
            <TextInput
              label="Nama Fasilitas"
              required
              placeholder="Contoh: Lemari penyimpanan"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Satuan"
              required
              placeholder="Pilih satuan"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              options={UNIT_OPTIONS}
            />
            <TextInput
              label="Jumlah"
              type="number"
              required
              min={0}
              step={1}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              helperText="Isi 0 apabila fasilitas belum tersedia."
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
          <span className="text-xs text-[#64748b]">Kolom bertanda * wajib diisi.</span>
          <div className="flex flex-wrap gap-2">
            {editingItem ? (
              <Button type="button" variant="secondary" onClick={resetForm}>
                Batal
              </Button>
            ) : null}
            <Button type="submit" isLoading={isBusy}>
              {editingItem ? "Simpan Perubahan" : "Simpan Data Fasilitas"}
            </Button>
          </div>
        </div>
      </form>

      {/* Daftar Fasilitas Masjid */}
      <div className="mt-4">
        <div className="mb-3">
          <h2 className="text-lg font-bold text-[#172b24]">Daftar Fasilitas Masjid</h2>
          <p className="text-sm text-[#64748b]">Daftar fasilitas terdaftar pada masjid ini.</p>
        </div>

        {/* Tab Kategori Scrollable */}
        <div className="mb-3 flex gap-2 overflow-x-auto pb-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`min-h-11 shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
              selectedCategory === ""
                ? "border-[#16734f] bg-[#eaf5ef] text-[#16734f]"
                : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
            }`}
          >
            Semua Fasilitas
          </button>
          {FACILITY_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-11 shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition-colors ${
                selectedCategory === cat
                  ? "border-[#16734f] bg-[#eaf5ef] text-[#16734f]"
                  : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Toolbar Pencarian & Filter Satuan */}
        <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <TextInput
              label="Cari Fasilitas"
              placeholder="Cari nama fasilitas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search
              className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-[#64748b]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
          <SelectField
            label="Filter Satuan"
            value={selectedUnit}
            onChange={(e) => setSelectedUnit(e.target.value)}
            options={[{ value: "", label: "Semua Satuan" }, ...UNIT_OPTIONS]}
          />
        </div>

        {/* List Bordered */}
        <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
          {filteredItems.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#64748b]">
              {items.length === 0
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
                      variant="secondary"
                      onClick={() => handleEditItem(item)}
                      leftIcon={<Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />}
                    >
                      Edit
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => setDeletingItem(item)}
                      leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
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

      {/* Modal Konfirmasi Hapus */}
      <ModalDialog
        isOpen={Boolean(deletingItem)}
        title="Konfirmasi Hapus Fasilitas"
        onClose={() => setDeletingItem(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingItem(null)}>
              Batal
            </Button>
            <Button variant="danger" isLoading={isBusy} onClick={handleConfirmDelete}>
              Ya, Hapus Fasilitas
            </Button>
          </>
        }
      >
        <p>
          Apakah Anda yakin ingin menghapus fasilitas <strong>{deletingItem?.name}</strong>?
        </p>
      </ModalDialog>
    </div>
  );
}
