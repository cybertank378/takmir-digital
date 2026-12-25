"use client";

import { type SubmitEvent, useEffect, useState } from "react";
import type {
  ActivitySectionCode,
  MasterDataEntity,
  MasterDataItem,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import Button from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import { SelectField } from "@/shared-ui/components/SelectField";
import Switch from "@/shared-ui/components/Switch";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface MasterDataFormModalProps {
  readonly open: boolean;
  readonly entity: MasterDataEntity;
  readonly editingItem: MasterDataItem | null;
  readonly defaultRegionType?: RegionType;
  readonly districts?: readonly { readonly code: string; readonly name: string }[];
  readonly isSaving: boolean;
  readonly errorMessage: string | null;
  readonly onClose: () => void;
  readonly onSubmit: (payload: Record<string, unknown>) => Promise<void>;
}

const SECTION_OPTIONS: readonly { readonly value: ActivitySectionCode; readonly label: string }[] =
  [
    { value: "A", label: "A - Kelembagaan dan Ekonomi Masjid" },
    { value: "B", label: "B - Dakwah dan Pendidikan" },
    { value: "C", label: "C - Sosial dan Kemasyarakatan" },
    { value: "D", label: "D - Kepemudaan dan Kaderisasi" },
    { value: "E", label: "E - Tradisi, Seni, dan Kebudayaan Islam" },
    { value: "F", label: "F - Keagamaan dan Keahlian Khusus" },
    { value: "G", label: "G - Lingkungan dan Kesiapsiagaan" },
  ];

export function MasterDataFormModal({
  open,
  entity,
  editingItem,
  defaultRegionType = "DISTRICT",
  districts = [],
  isSaving,
  errorMessage,
  onClose,
  onSubmit,
}: MasterDataFormModalProps) {
  const [regionType, setRegionType] = useState<RegionType>(defaultRegionType);
  const [districtCode, setDistrictCode] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [defaultUnit, setDefaultUnit] = useState("Unit");
  const [sectionCode, setSectionCode] = useState<ActivitySectionCode>("A");
  const [sectionTitle, setSectionTitle] = useState("Kelembagaan dan Ekonomi Masjid");
  const [questionCode, setQuestionCode] = useState("");
  const [label, setLabel] = useState("");
  const [refType, setRefType] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (!editingItem) {
      setRegionType(defaultRegionType);
      setDistrictCode(districts[0]?.code ?? "");
      setCode("");
      setName("");
      setCategory("");
      setDefaultUnit("Unit");
      setSectionCode("A");
      setSectionTitle("Kelembagaan dan Ekonomi Masjid");
      setQuestionCode("");
      setLabel("");
      setRefType("");
      setSortOrder("0");
      setIsActive(true);
      return;
    }

    setIsActive(editingItem.isActive);
    if (editingItem.entity === "regions") {
      setRegionType(editingItem.regionType);
      setCode(editingItem.code);
      setName(editingItem.name);
      setDistrictCode(editingItem.districtCode ?? "");
    } else if (editingItem.entity === "facility-masters") {
      setCode(editingItem.code);
      setCategory(editingItem.category);
      setName(editingItem.name);
      setDefaultUnit(editingItem.defaultUnit);
      setSortOrder(String(editingItem.sortOrder));
    } else if (editingItem.entity === "activity-indicators") {
      setSectionCode(editingItem.sectionCode);
      setSectionTitle(editingItem.sectionTitle);
      setQuestionCode(editingItem.questionCode);
      setLabel(editingItem.label);
      setSortOrder(String(editingItem.sortOrder));
    } else if (editingItem.entity === "references") {
      setRefType(editingItem.type);
      setCode(editingItem.code);
      setLabel(editingItem.label);
      setSortOrder(String(editingItem.sortOrder));
    }
  }, [open, editingItem, defaultRegionType, districts]);

  const handleFormSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (entity === "regions") {
      if (editingItem) {
        await onSubmit({
          regionType,
          name: name.trim(),
          ...(regionType === "SUB_DISTRICT" ? { districtCode: districtCode.trim() } : {}),
          isActive,
        });
      } else {
        await onSubmit({
          regionType,
          code: code.trim(),
          name: name.trim(),
          ...(regionType === "SUB_DISTRICT" ? { districtCode: districtCode.trim() } : {}),
          isActive,
        });
      }
      return;
    }

    if (entity === "facility-masters") {
      await onSubmit({
        code: code.trim(),
        category: category.trim(),
        name: name.trim(),
        defaultUnit: defaultUnit.trim(),
        sortOrder: Number.parseInt(sortOrder || "0", 10) || 0,
        isActive,
      });
      return;
    }

    if (entity === "activity-indicators") {
      await onSubmit({
        sectionCode,
        sectionTitle: sectionTitle.trim(),
        questionCode: questionCode.trim(),
        label: label.trim(),
        sortOrder: Number.parseInt(sortOrder || "0", 10) || 0,
        isActive,
      });
      return;
    }

    await onSubmit({
      type: refType.trim(),
      code: code.trim(),
      label: label.trim(),
      sortOrder: Number.parseInt(sortOrder || "0", 10) || 0,
      isActive,
    });
  };

  const title = editingItem ? "Edit Master Data" : "Tambah Master Data";

  return (
    <Modal
      open={open}
      title={title}
      onClose={() => {
        if (!isSaving) onClose();
      }}
      size="md"
    >
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
          >
            {errorMessage}
          </div>
        ) : null}

        {entity === "regions" ? (
          <>
            <SelectField
              label="Jenis Wilayah"
              required
              disabled={Boolean(editingItem)}
              value={regionType}
              onChange={(e) => setRegionType(e.target.value as RegionType)}
              options={[
                { value: "DISTRICT", label: "Kecamatan" },
                { value: "SUB_DISTRICT", label: "Kelurahan" },
              ]}
            />
            {regionType === "SUB_DISTRICT" ? (
              <SelectField
                label="Kecamatan Induk"
                required
                value={districtCode}
                onChange={(e) => setDistrictCode(e.target.value)}
                options={districts.map((d) => ({
                  value: d.code,
                  label: `${d.code} - ${d.name}`,
                }))}
              />
            ) : null}
            <TextField
              label="Kode Wilayah (Kemendagri)"
              required
              disabled={Boolean(editingItem)}
              placeholder={regionType === "DISTRICT" ? "Contoh: 367101" : "Contoh: 3671011001"}
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <TextField
              label="Nama Wilayah"
              required
              placeholder={regionType === "DISTRICT" ? "Contoh: Tangerang" : "Contoh: Sukasari"}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </>
        ) : null}

        {entity === "facility-masters" ? (
          <>
            <TextField
              label="Kode Fasilitas"
              required
              placeholder="Contoh: SOUND_SYSTEM"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <TextField
              label="Kategori"
              required
              placeholder="Contoh: Sarana Ibadah"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
            <TextField
              label="Nama Fasilitas"
              required
              placeholder="Contoh: Sound System"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Satuan Default"
                required
                placeholder="Contoh: Unit"
                value={defaultUnit}
                onChange={(e) => setDefaultUnit(e.target.value)}
              />
              <TextField
                label="Urutan"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
          </>
        ) : null}

        {entity === "activity-indicators" ? (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <SelectField
                label="Bidang"
                required
                value={sectionCode}
                onChange={(e) => {
                  const next = e.target.value as ActivitySectionCode;
                  setSectionCode(next);
                  const found = SECTION_OPTIONS.find((s) => s.value === next);
                  if (found) {
                    setSectionTitle(found.label.replace(/^[A-G]\s*-\s*/, ""));
                  }
                }}
                options={SECTION_OPTIONS}
              />
              <TextField
                label="Kode Pertanyaan"
                required
                placeholder="Contoh: A1"
                value={questionCode}
                onChange={(e) => setQuestionCode(e.target.value)}
              />
            </div>
            <TextField
              label="Judul Bidang"
              required
              value={sectionTitle}
              onChange={(e) => setSectionTitle(e.target.value)}
            />
            <TextAreaField
              label="Label Indikator"
              required
              rows={3}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
            <TextField
              label="Urutan"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
            />
          </>
        ) : null}

        {entity === "references" ? (
          <>
            <TextField
              label="Tipe Referensi"
              required
              placeholder="Contoh: TIPOLOGI_MASJID"
              value={refType}
              onChange={(e) => setRefType(e.target.value)}
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField
                label="Kode"
                required
                placeholder="Contoh: MASJID_JAMI"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <TextField
                label="Urutan"
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </div>
            <TextField
              label="Label"
              required
              placeholder="Contoh: Masjid Jami'"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </>
        ) : null}

        <div className="flex items-center justify-between rounded-lg border border-[#e2e8f0] px-3 py-2">
          <span className="text-sm font-medium text-[#172b24]">Status Aktif</span>
          <Switch checked={isActive} onChange={setIsActive} name="isActive" />
        </div>

        <div className="mt-2 flex justify-end gap-2">
          <Button type="button" variant="outline" disabled={isSaving} onClick={onClose}>
            Batal
          </Button>
          <Button type="submit" loading={isSaving}>
            {editingItem ? "Simpan Perubahan" : "Simpan Data"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
