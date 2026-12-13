"use client";

import { FilePlus2, ListChecks, Signpost } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { type PapanisasiStatus, UserRole } from "@/libs/enums";
import { usePapanisasiApi } from "@/modules/papanisasi/presentation/hooks/usePapanisasiApi";
import { PapanisasiFormView } from "@/sections/papanisasi/molecules/PapanisasiFormView";
import { PapanisasiHeroView } from "@/sections/papanisasi/molecules/PapanisasiHeroView";
import { PapanisasiInspectionModal } from "@/sections/papanisasi/molecules/PapanisasiInspectionModal";
import { PapanisasiTableView } from "@/sections/papanisasi/molecules/PapanisasiTableView";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";

type PapanisasiTabKey = "submit" | "list";

interface PapanisasiWorkspaceViewProps {
  readonly role: UserRole;
}

export function PapanisasiWorkspaceView({ role }: PapanisasiWorkspaceViewProps) {
  const router = useRouter();
  const isSuperAdmin = role === UserRole.SUPER_ADMIN;
  const isAdminLtmnu = role === UserRole.ADMIN_LTMNU;

  const {
    items,
    eligibleMosques,
    selected,
    pagination,
    isLoading,
    isLoadingMosques,
    isSubmitting,
    error,
    clearError,
    resetSelected,
    fetchEligibleMosques,
    fetchPapanisasis,
    fetchPapanisasiById,
    submitPapanisasi,
    reviewPapanisasi,
  } = usePapanisasiApi();

  const [activeTab, setActiveTab] = useState<PapanisasiTabKey>(isAdminLtmnu ? "submit" : "list");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<PapanisasiStatus | "">("");
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    void fetchPapanisasis({
      search: search || undefined,
      status: statusFilter || undefined,
      page,
      limit: 10,
    });
  }, [fetchPapanisasis, search, statusFilter, page]);

  useEffect(() => {
    if (isAdminLtmnu) {
      void fetchEligibleMosques();
    }
  }, [isAdminLtmnu, fetchEligibleMosques]);

  const tabItems = useMemo<readonly TabItem<PapanisasiTabKey>[]>(() => {
    const listTab: TabItem<PapanisasiTabKey> = {
      value: "list",
      label: `Daftar Masjid Pengajuan Papanisasi (${pagination.total})`,
      description: isSuperAdmin
        ? "Tinjau foto posisi plang & proses persetujuan"
        : "Pantau status pengajuan papanisasi masjid",
      icon: <ListChecks className="h-4 w-4" aria-hidden="true" />,
    };

    if (!isAdminLtmnu) {
      return [listTab];
    }

    return [
      {
        value: "submit",
        label: "Pengajuan Papanisasi",
        description: "Unggah foto posisi penempatan plang masjid",
        icon: <FilePlus2 className="h-4 w-4" aria-hidden="true" />,
      },
      listTab,
    ];
  }, [isAdminLtmnu, isSuperAdmin, pagination.total]);

  const handleOpenModal = (id: string) => {
    setIsModalOpen(true);
    void fetchPapanisasiById(id);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    resetSelected();
    clearError();
  };

  return (
    <div className="space-y-6">
      <header className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Signpost className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            {isSuperAdmin ? "Persetujuan Papanisasi Masjid" : "Pengajuan Papanisasi Masjid"}
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b]">
            {isSuperAdmin
              ? "Tinjau foto posisi penempatan plang masjid dan berikan keputusan persetujuan."
              : "Ajukan pemasangan plang masjid terverifikasi beserta foto posisi penempatan plang."}
          </p>
        </div>
      </header>

      <PapanisasiHeroView items={items} totalCount={pagination.total} />

      <Tabs
        items={tabItems}
        value={activeTab}
        onChange={setActiveTab}
        variant="card"
        ariaLabel="Tab Pengajuan Papanisasi"
      />

      {activeTab === "submit" && isAdminLtmnu ? (
        <PapanisasiFormView
          eligibleMosques={eligibleMosques}
          isLoadingMosques={isLoadingMosques}
          isSubmitting={isSubmitting}
          serverError={error}
          onClearServerError={clearError}
          onSubmit={async (payload) => {
            const created = await submitPapanisasi(payload);
            if (!created) return false;
            setActiveTab("list");
            setPage(1);
            await fetchPapanisasis({ page: 1, limit: 10 });
            router.refresh();
            return true;
          }}
        />
      ) : (
        <PapanisasiTableView
          items={items}
          pagination={pagination}
          isLoading={isLoading}
          isSuperAdmin={isSuperAdmin}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onStatusFilterChange={(val) => {
            setStatusFilter(val);
            setPage(1);
          }}
          onPageChange={setPage}
          onInspect={(item) => handleOpenModal(item.id)}
        />
      )}

      <PapanisasiInspectionModal
        item={selected}
        isOpen={isModalOpen}
        canReview={isSuperAdmin}
        isSubmitting={isSubmitting}
        serverError={error}
        onClose={handleCloseModal}
        onReview={async (payload) => {
          if (!selected) return;
          const updated = await reviewPapanisasi(selected.id, payload);
          if (updated) {
            await fetchPapanisasis({
              search: search || undefined,
              status: statusFilter || undefined,
              page,
              limit: 10,
            });
            router.refresh();
          }
        }}
      />
    </div>
  );
}
