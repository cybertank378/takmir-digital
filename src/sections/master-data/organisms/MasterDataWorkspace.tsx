"use client";

import { Ban, Pencil, Plus } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type {
  ActivitySectionCode,
  MasterDataEntity,
  MasterDataItem,
  MasterDataStatusFilter,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import { useMasterDataApi } from "@/modules/master-data/presentation/hooks/useMasterDataApi";
import { MasterDataFormModal } from "@/sections/master-data/molecules/MasterDataFormModal";
import Badge from "@/shared-ui/components/Badge";
import Button from "@/shared-ui/components/Button";
import Card from "@/shared-ui/components/Card";
import { Modal } from "@/shared-ui/components/Modal";
import Pagination from "@/shared-ui/components/Pagination";
import SearchField from "@/shared-ui/components/SearchField";
import { SelectField } from "@/shared-ui/components/SelectField";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

const ENTITY_TABS: readonly { readonly key: MasterDataEntity; readonly label: string }[] = [
  { key: "regions", label: "Wilayah" },
  { key: "facility-masters", label: "Fasilitas" },
  { key: "activity-indicators", label: "Indikator Kegiatan" },
  { key: "references", label: "Referensi" },
];

const PAGE_LIMIT = 10;

interface MasterDataWorkspaceProps {
  readonly canModify?: boolean;
}

export function MasterDataWorkspace({ canModify = false }: MasterDataWorkspaceProps) {
  const api = useMasterDataApi();
  const [activeEntity, setActiveEntity] = useState<MasterDataEntity>("regions");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<MasterDataStatusFilter>("all");
  const [regionType, setRegionType] = useState<RegionType>("DISTRICT");
  const [sectionCode, setSectionCode] = useState<ActivitySectionCode | "">("");

  const [items, setItems] = useState<readonly MasterDataItem[]>([]);
  const [total, setTotal] = useState(0);
  const [districts, setDistricts] = useState<
    readonly { readonly code: string; readonly name: string }[]
  >([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterDataItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deactivatingItem, setDeactivatingItem] = useState<MasterDataItem | null>(null);

  const loadData = useCallback(async () => {
    const res = await api.list(activeEntity, {
      page,
      limit: PAGE_LIMIT,
      search: search.trim() || undefined,
      status: statusFilter,
      regionType: activeEntity === "regions" ? regionType : undefined,
      sectionCode: activeEntity === "activity-indicators" && sectionCode ? sectionCode : undefined,
    });
    if (res.ok) {
      setItems(res.data.items);
      setTotal(res.data.total);
      if (res.data.facets?.districts) {
        setDistricts(res.data.facets.districts);
      }
    }
  }, [activeEntity, api.list, page, regionType, search, sectionCode, statusFilter]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleTabChange = (nextEntity: MasterDataEntity) => {
    setActiveEntity(nextEntity);
    setPage(1);
    setSearch("");
    setStatusFilter("all");
    setSectionCode("");
  };

  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormError(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (item: MasterDataItem) => {
    setEditingItem(item);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmitModal = async (payload: Record<string, unknown>) => {
    setFormError(null);
    const res = editingItem
      ? await api.update(activeEntity, editingItem.id, payload as never)
      : await api.create(activeEntity, payload as never);

    if (!res.ok) {
      setFormError(res.message);
      return;
    }

    setModalOpen(false);
    await loadData();
  };

  const handleConfirmDeactivate = async () => {
    if (!deactivatingItem) return;
    const res = await api.deactivate(activeEntity, deactivatingItem.id);
    if (res.ok) {
      setDeactivatingItem(null);
      await loadData();
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Tab Entitas */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {ENTITY_TABS.map((tab) => {
            const isActive = tab.key === activeEntity;
            return (
              <Button
                key={tab.key}
                type="button"
                size="sm"
                variant={isActive ? "filled" : "outline"}
                color={isActive ? "primary" : "secondary"}
                onClick={() => handleTabChange(tab.key)}
              >
                {tab.label}
              </Button>
            );
          })}
        </div>

        {canModify ? (
          <Button type="button" leftIcon={Plus} onClick={handleOpenCreate}>
            Tambah Data
          </Button>
        ) : null}
      </div>

      <Card>
        {/* Filter Toolbar */}
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <SearchField
              placeholder="Cari kode atau nama..."
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
            />
          </div>

          <SelectField
            aria-label="Filter status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as MasterDataStatusFilter);
              setPage(1);
            }}
            options={[
              { value: "all", label: "Semua Status" },
              { value: "active", label: "Aktif" },
              { value: "inactive", label: "Nonaktif" },
            ]}
          />

          {activeEntity === "regions" ? (
            <SelectField
              aria-label="Jenis wilayah"
              value={regionType}
              onChange={(e) => {
                setRegionType(e.target.value as RegionType);
                setPage(1);
              }}
              options={[
                { value: "DISTRICT", label: "Kecamatan" },
                { value: "SUB_DISTRICT", label: "Kelurahan" },
              ]}
            />
          ) : null}

          {activeEntity === "activity-indicators" ? (
            <SelectField
              aria-label="Filter bidang"
              value={sectionCode}
              onChange={(e) => {
                setSectionCode(e.target.value as ActivitySectionCode | "");
                setPage(1);
              }}
              options={[
                { value: "", label: "Semua Bidang (A-G)" },
                { value: "A", label: "Bidang A" },
                { value: "B", label: "Bidang B" },
                { value: "C", label: "Bidang C" },
                { value: "D", label: "Bidang D" },
                { value: "E", label: "Bidang E" },
                { value: "F", label: "Bidang F" },
                { value: "G", label: "Bidang G" },
              ]}
            />
          ) : null}
        </div>

        {/* Tabel Data */}
        <Table>
          <TableHead>
            <TableRow>
              <TableHeaderCell>Kode</TableHeaderCell>
              <TableHeaderCell>
                {activeEntity === "regions"
                  ? "Nama Wilayah"
                  : activeEntity === "facility-masters"
                    ? "Nama Fasilitas"
                    : activeEntity === "activity-indicators"
                      ? "Indikator Pertanyaan"
                      : "Label Referensi"}
              </TableHeaderCell>
              <TableHeaderCell>
                {activeEntity === "regions"
                  ? "Keterangan"
                  : activeEntity === "facility-masters"
                    ? "Kategori / Satuan"
                    : activeEntity === "activity-indicators"
                      ? "Bidang"
                      : "Tipe"}
              </TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              {canModify ? <TableHeaderCell className="text-right">Aksi</TableHeaderCell> : null}
            </TableRow>
          </TableHead>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={canModify ? 5 : 4}
                  className="py-8 text-center text-sm text-[#64748b]"
                >
                  {api.loading ? "Memuat data..." : "Tidak ada data master yang ditemukan."}
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => {
                const displayCode =
                  item.entity === "activity-indicators" ? item.questionCode : item.code;
                const displayMain =
                  item.entity === "regions" || item.entity === "facility-masters"
                    ? item.name
                    : item.label;
                const displayMeta =
                  item.entity === "regions"
                    ? item.regionType === "SUB_DISTRICT"
                      ? `Kelurahan (${item.districtName ?? item.districtCode ?? "-"})`
                      : "Kecamatan"
                    : item.entity === "facility-masters"
                      ? `${item.category} · ${item.defaultUnit}`
                      : item.entity === "activity-indicators"
                        ? `${item.sectionCode} - ${item.sectionTitle}`
                        : item.type;

                return (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono text-xs font-semibold text-[#064d36]">
                      {displayCode}
                    </TableCell>
                    <TableCell className="font-medium text-[#172b24]">{displayMain}</TableCell>
                    <TableCell className="text-xs text-[#64748b]">{displayMeta}</TableCell>
                    <TableCell>
                      <Badge color={item.isActive ? "success" : "secondary"}>
                        {item.isActive ? "Aktif" : "Nonaktif"}
                      </Badge>
                    </TableCell>
                    {canModify ? (
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            leftIcon={Pencil}
                            onClick={() => handleOpenEdit(item)}
                          >
                            Edit
                          </Button>
                          {item.isActive ? (
                            <Button
                              type="button"
                              size="sm"
                              variant="label"
                              color="error"
                              leftIcon={Ban}
                              onClick={() => setDeactivatingItem(item)}
                            >
                              Nonaktifkan
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    ) : null}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>

        <div className="mt-4">
          <Pagination
            currentPage={page}
            totalItems={total}
            itemsPerPage={PAGE_LIMIT}
            onPageChangeAction={setPage}
          />
        </div>
      </Card>

      <MasterDataFormModal
        open={modalOpen}
        entity={activeEntity}
        editingItem={editingItem}
        defaultRegionType={regionType}
        districts={districts}
        isSaving={api.loading}
        errorMessage={formError}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitModal}
      />

      <Modal
        open={Boolean(deactivatingItem)}
        title="Konfirmasi Nonaktifkan Data Master"
        onClose={() => {
          if (!api.loading) setDeactivatingItem(null);
        }}
        onSubmit={handleConfirmDeactivate}
        submitText="Ya, Nonaktifkan"
        submitColor="error"
        submitLoading={api.loading}
        cancelText="Batal"
      >
        <p className="text-sm text-[#172b24]">
          Apakah Anda yakin ingin menonaktifkan data master ini? Data tetap tersimpan namun tidak
          ditampilkan pada pilihan aktif.
        </p>
      </Modal>
    </div>
  );
}
