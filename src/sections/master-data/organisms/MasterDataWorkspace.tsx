"use client";

import { BookOpen, Building2, ClipboardList, MapPin } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ActivitySectionCode,
  MasterDataEntity,
  MasterDataItem,
  MasterDataStatusFilter,
  RegionType,
} from "@/modules/master-data/domain/types/MasterDataTypes";
import { useMasterDataApi } from "@/modules/master-data/presentation/hooks/useMasterDataApi";
import { MasterDataFilterToolbar } from "@/sections/master-data/molecules/MasterDataFilterToolbar";
import { MasterDataFormModal } from "@/sections/master-data/molecules/MasterDataFormModal";
import { MasterDataHeader } from "@/sections/master-data/molecules/MasterDataHeader";
import { MasterDataSummaryCards } from "@/sections/master-data/molecules/MasterDataSummaryCards";
import { MasterDataTable } from "@/sections/master-data/molecules/MasterDataTable";
import Card from "@/shared-ui/components/Card";
import Divider from "@/shared-ui/components/Divider";
import { Modal } from "@/shared-ui/components/Modal";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";
import { MasjidIcon } from "@/shared-ui/components/Icons";

const ENTITY_TABS: readonly TabItem<MasterDataEntity>[] = [
  {
    value: "regions",
    label: "Wilayah",
    description: "Kecamatan & Kelurahan",
    icon: (active) => (
      <MapPin
        className={`h-4 w-4 ${active ? "text-[#16734f]" : "text-slate-400"}`}
        strokeWidth={1.75}
      />
    ),
  },
  {
    value: "facility-masters",
    label: "Fasilitas",
    description: "Master Sarpras Masjid",
    icon: (active) => (
      <MasjidIcon
        className={`h-4 w-4 ${active ? "text-[#16734f]" : "text-slate-400"}`}
        strokeWidth={1.75}
      />
    ),
  },
  {
    value: "activity-indicators",
    label: "Indikator Kegiatan",
    description: "Indikator Bidang A–G",
    icon: (active) => (
      <ClipboardList
        className={`h-4 w-4 ${active ? "text-[#16734f]" : "text-slate-400"}`}
        strokeWidth={1.75}
      />
    ),
  },
  {
    value: "references",
    label: "Referensi",
    description: "Opsi Referensi Sistem",
    icon: (active) => (
      <BookOpen
        className={`h-4 w-4 ${active ? "text-[#16734f]" : "text-slate-400"}`}
        strokeWidth={1.75}
      />
    ),
  },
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
  const [districtCodeFilter, setDistrictCodeFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sectionCode, setSectionCode] = useState<ActivitySectionCode | "">("");
  const [referenceTypeFilter, setReferenceTypeFilter] = useState("");

  const [items, setItems] = useState<readonly MasterDataItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [districts, setDistricts] = useState<
    readonly { readonly code: string; readonly name: string }[]
  >([]);
  const [categories, setCategories] = useState<readonly string[]>([]);
  const [referenceTypes, setReferenceTypes] = useState<readonly string[]>([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterDataItem | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [deactivatingItem, setDeactivatingItem] = useState<MasterDataItem | null>(null);

  const requestSeqRef = useRef(0);

  const loadData = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setLoadError(null);

    const res = await api.list(activeEntity, {
      page,
      limit: PAGE_LIMIT,
      search: search.trim() || undefined,
      status: statusFilter,
      regionType: activeEntity === "regions" ? regionType : undefined,
      districtCode:
        activeEntity === "regions" && regionType === "SUB_DISTRICT" && districtCodeFilter
          ? districtCodeFilter
          : undefined,
      category: activeEntity === "facility-masters" && categoryFilter ? categoryFilter : undefined,
      sectionCode: activeEntity === "activity-indicators" && sectionCode ? sectionCode : undefined,
      referenceType:
        activeEntity === "references" && referenceTypeFilter ? referenceTypeFilter : undefined,
    });

    if (seq !== requestSeqRef.current) return;

    if (!res.ok) {
      setItems([]);
      setTotal(0);
      setLoadError(res.message || "Gagal memuat data master.");
      return;
    }

    setItems(res.data.items);
    setTotal(res.data.total);
    if (res.data.facets?.districts) setDistricts(res.data.facets.districts);
    if (res.data.facets?.categories) setCategories(res.data.facets.categories);
    if (res.data.facets?.referenceTypes) setReferenceTypes(res.data.facets.referenceTypes);
  }, [
    activeEntity,
    api.list,
    categoryFilter,
    districtCodeFilter,
    page,
    referenceTypeFilter,
    regionType,
    search,
    sectionCode,
    statusFilter,
  ]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleTabChange = (nextEntity: MasterDataEntity) => {
    setActiveEntity(nextEntity);
    setPage(1);
    setSearch("");
    setStatusFilter("all");
    setDistrictCodeFilter("");
    setCategoryFilter("");
    setSectionCode("");
    setReferenceTypeFilter("");
    setLoadError(null);
  };

  const handleResetFilters = () => {
    setPage(1);
    setSearch("");
    setStatusFilter("all");
    setDistrictCodeFilter("");
    setCategoryFilter("");
    setSectionCode("");
    setReferenceTypeFilter("");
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

  const activeOnPage = useMemo(() => items.filter((item) => item.isActive).length, [items]);
  const inactiveOnPage = useMemo(() => items.filter((item) => !item.isActive).length, [items]);
  const hasActiveFilters = Boolean(
    search.trim() ||
    statusFilter !== "all" ||
    districtCodeFilter ||
    categoryFilter ||
    sectionCode ||
    referenceTypeFilter,
  );

  return (
    <div className="flex flex-col gap-5">
      <MasterDataHeader
        canModify={canModify}
        loading={api.loading}
        onRefresh={() => void loadData()}
        onCreate={() => {
          setEditingItem(null);
          setFormError(null);
          setModalOpen(true);
        }}
      />

      <MasterDataSummaryCards
        activeEntity={activeEntity}
        total={total}
        activeOnPage={activeOnPage}
        inactiveOnPage={inactiveOnPage}
        districtsCount={districts.length}
        categoriesCount={categories.length}
        referenceTypesCount={referenceTypes.length}
      />

      <Tabs
        variant="card"
        ariaLabel="Kategori Master Data"
        items={ENTITY_TABS}
        value={activeEntity}
        onChange={handleTabChange}
        responsiveLimits={{ mobile: 2, tablet: 4, desktop: 4 }}
      />

      <Card>
        <MasterDataFilterToolbar
          activeEntity={activeEntity}
          total={total}
          search={search}
          statusFilter={statusFilter}
          regionType={regionType}
          districtCodeFilter={districtCodeFilter}
          categoryFilter={categoryFilter}
          sectionCode={sectionCode}
          referenceTypeFilter={referenceTypeFilter}
          districts={districts}
          categories={categories}
          referenceTypes={referenceTypes}
          hasActiveFilters={hasActiveFilters}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onStatusChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          onRegionTypeChange={(val) => {
            setRegionType(val);
            setDistrictCodeFilter("");
            setPage(1);
          }}
          onDistrictCodeChange={(val) => {
            setDistrictCodeFilter(val);
            setPage(1);
          }}
          onCategoryChange={(val) => {
            setCategoryFilter(val);
            setPage(1);
          }}
          onSectionCodeChange={(val) => {
            setSectionCode(val);
            setPage(1);
          }}
          onReferenceTypeChange={(val) => {
            setReferenceTypeFilter(val);
            setPage(1);
          }}
          onResetFilters={handleResetFilters}
        />

        <Divider spacing="sm" />

        <MasterDataTable
          activeEntity={activeEntity}
          items={items}
          total={total}
          page={page}
          pageLimit={PAGE_LIMIT}
          loading={api.loading}
          loadError={loadError}
          canModify={canModify}
          hasActiveFilters={hasActiveFilters}
          onRetry={() => void loadData()}
          onResetFilters={handleResetFilters}
          onEdit={(item) => {
            setEditingItem(item);
            setFormError(null);
            setModalOpen(true);
          }}
          onDeactivate={(item) => setDeactivatingItem(item)}
          onPageChange={setPage}
        />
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
          lagi aktif untuk pilihan baru.
        </p>
      </Modal>
    </div>
  );
}
