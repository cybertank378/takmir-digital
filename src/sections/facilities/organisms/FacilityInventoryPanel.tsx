"use client";

import { CheckCircle2, LayoutGrid, ListPlus, Plus } from "lucide-react";
import { type SubmitEvent, useCallback, useMemo, useRef, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import { FACILITY_CATEGORIES } from "@/modules/facilities/domain/constants/defaultFacilities";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { useFacilitiesApi } from "@/modules/facilities/presentation/hooks/useFacilitiesApi";
import { FacilityFormCard } from "@/sections/facilities/molecules/FacilityFormCard";
import { FacilityListCard } from "@/sections/facilities/molecules/FacilityListCard";
import { Button } from "@/shared-ui/components/Button";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import { MasjidIcon } from "@/shared-ui/components/Icons";
import { Modal } from "@/shared-ui/components/Modal";

interface FacilityDraftValues {
  readonly category: string;
  readonly name: string;
  readonly unit: string;
  readonly qty: string;
}

const EMPTY_FACILITY_DRAFT: FacilityDraftValues = {
  category: "",
  name: "",
  unit: "",
  qty: "0",
};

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

  const [editingItem, setEditingItem] = useState<FacilityDTO | null>(null);
  const [category, setCategory] = useState<string>("");
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [qty, setQty] = useState("0");

  const [deletingItem, setDeletingItem] = useState<FacilityDTO | null>(null);

  const facilityInitialValues = useMemo<FacilityDraftValues>(() => {
    if (!editingItem) return EMPTY_FACILITY_DRAFT;
    return {
      category: editingItem.category,
      name: editingItem.name,
      unit: editingItem.unit,
      qty: String(editingItem.qty),
    };
  }, [editingItem]);

  const facilityDraftValues = useMemo<FacilityDraftValues>(
    () => ({ category, name, unit, qty }),
    [category, name, unit, qty],
  );

  const handleRestoreFacilityDraft = useCallback((restored: FacilityDraftValues) => {
    setCategory(restored.category);
    setName(restored.name);
    setUnit(restored.unit);
    setQty(restored.qty);
  }, []);

  const facilityDraft = useFormDraft({
    formKey: editingItem ? `facility-edit:${editingItem.id}` : "facility-create",
    mosqueId,
    values: facilityDraftValues,
    initialValues: facilityInitialValues,
    onRestore: handleRestoreFacilityDraft,
  });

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

  const handleSaveFacility = async (event: SubmitEvent<HTMLFormElement>) => {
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
      await facilityDraft.clearDraft();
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
      <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
          <MasjidIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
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

      <div className="flex flex-wrap justify-end gap-2">
        {items.length === 0 ? (
          <Button
            type="button"
            variant="label"
            color="secondary"
            loading={isBusy}
            onClick={handleInitializeDefaults}
            leftIcon={ListPlus}
          >
            Inisialisasi 56 Fasilitas Bawaan
          </Button>
        ) : null}
        <Button type="button" color="primary" onClick={handleStartAdd} leftIcon={Plus}>
          Tambah Fasilitas Baru
        </Button>
      </div>

      {feedback ? (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-sm ${
            feedback.ok
              ? "border-[#b7e1cc] bg-[#eaf5ef] text-[#135c40]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#991b1b]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      <DraftStatusBar
        status={facilityDraft.status}
        lastSavedAt={facilityDraft.lastSavedAt}
        isOffline={facilityDraft.isOffline}
        pendingDraft={facilityDraft.pendingDraft}
        onRestore={facilityDraft.restoreDraft}
        onDiscard={facilityDraft.discardDraft}
      />

      <FacilityFormCard
        formRef={formRef}
        isEditing={Boolean(editingItem)}
        isBusy={isBusy}
        category={category}
        name={name}
        unit={unit}
        qty={qty}
        categories={FACILITY_CATEGORIES}
        unitOptions={UNIT_OPTIONS}
        onCategoryChange={setCategory}
        onNameChange={setName}
        onUnitChange={setUnit}
        onQtyChange={setQty}
        onCancelEdit={resetForm}
        onSubmit={handleSaveFacility}
      />

      <FacilityListCard
        totalItemsCount={items.length}
        filteredItems={filteredItems}
        categories={FACILITY_CATEGORIES}
        unitOptions={UNIT_OPTIONS}
        selectedCategory={selectedCategory}
        selectedUnit={selectedUnit}
        search={search}
        onSelectCategory={setSelectedCategory}
        onSelectUnit={setSelectedUnit}
        onSearchChange={setSearch}
        onEdit={handleEditItem}
        onDelete={setDeletingItem}
      />

      <Modal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        title="Hapus Data Fasilitas"
        size="sm"
        onSubmit={() => void handleConfirmDelete()}
        submitText="Hapus"
        submitColor="error"
        submitLoading={isBusy}
        cancelText="Batal"
      >
        <p className="text-sm text-[#475569]">
          Yakin ingin menghapus fasilitas{" "}
          <strong className="text-[#172b24]">{deletingItem?.name}</strong>? Tindakan ini tidak dapat
          dibatalkan.
        </p>
      </Modal>
    </div>
  );
}
