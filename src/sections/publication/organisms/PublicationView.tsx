"use client";

import { FilePlus2, ListChecks, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { PublicationStatus, UserRole } from "@/libs/enums";
import { usePublicationApi } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";
import { PublicationFormView } from "@/sections/publication/molecules/PublicationFormView";
import { PublicationHeroView } from "@/sections/publication/molecules/PublicationHeroView";
import { PublicationInspectionModal } from "@/sections/publication/molecules/PublicationInspectionModal";
import { PublicationTableView } from "@/sections/publication/molecules/PublicationTableView";
import { Button } from "@/shared-ui/components/Button";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";

type PublicationTabKey = "list" | "submit";

interface PublicationViewProps {
    readonly role: UserRole;
}

export function PublicationView({ role }: PublicationViewProps) {
    const router = useRouter();
    const {
        publications,
        eligibleMosques,
        selectedPublication,
        pagination,
        isLoading,
        isLoadingMosques,
        isSubmitting,
        error,
        clearError,
        fetchEligibleMosques,
        fetchPublications,
        fetchPublicationById,
        submitPublication,
        reviewPublication,
        resetSelectedPublication,
    } = usePublicationApi();

    const isSuperAdmin = role === "SUPER_ADMIN";
    const isAdminLtmnu = role === "ADMIN_LTMNU";

    const [activeTab, setActiveTab] = useState<PublicationTabKey>("list");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<PublicationStatus | "">("");
    const [overdueOnly, setOverdueOnly] = useState(false);
    const [page, setPage] = useState(1);
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        void fetchPublications({
            search: search || undefined,
            status: statusFilter || undefined,
            overdueOnly,
            page,
            limit: 10,
        });
    }, [fetchPublications, search, statusFilter, overdueOnly, page]);

    useEffect(() => {
        if (isAdminLtmnu && activeTab === "submit" && eligibleMosques.length === 0) {
            void fetchEligibleMosques();
        }
    }, [isAdminLtmnu, activeTab, eligibleMosques.length, fetchEligibleMosques]);

    const tabItems = useMemo<readonly TabItem<PublicationTabKey>[]>(() => {
        const listTab: TabItem<PublicationTabKey> = {
            value: "list",
            label: `Daftar Masjid Pengajuan Publikasi (${pagination.total})`,
            description: isSuperAdmin
                ? "Validasi foto bukti & persetujuan publikasi portal"
                : "Pantau status dan SLA pengajuan publikasi masjid",
            icon: <ListChecks className="h-4 w-4" aria-hidden="true" />,
        };

        if (!isAdminLtmnu) {
            return [listTab];
        }

        return [
            listTab,
            {
                value: "submit",
                label: "Pengajuan Publikasi",
                description: "Unggah foto bukti kunjungan & kronologi lapangan",
                icon: <FilePlus2 className="h-4 w-4" aria-hidden="true" />,
            },
        ];
    }, [isAdminLtmnu, isSuperAdmin, pagination.total]);

    const handleOpenInspectionModal = (publicationId: string) => {
        setIsModalOpen(true);
        void fetchPublicationById(publicationId);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        resetSelectedPublication();
    };

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {isAdminLtmnu ? "Pengajuan Publikasi" : "Approval Publikasi Masjid"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {isAdminLtmnu
                            ? "Ajukan publikasi masjid terverifikasi dengan unggahan 1–3 foto bukti dan kronologi lapangan."
                            : "Validasi laporan verifikasi lapangan Admin LTMNU dalam target SLA 24 jam sebelum tayang publik."}
                    </p>
                </div>

                {isAdminLtmnu && activeTab !== "submit" ? (
                    <Button
                        type="button"
                        variant="primary"
                        leftIcon={Plus}
                        onClick={() => setActiveTab("submit")}
                    >
                        Ajukan Publikasi Baru
                    </Button>
                ) : null}
            </header>

            {error && !isModalOpen && activeTab === "list" ? (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                    {error}
                </div>
            ) : null}

            <PublicationHeroView
                items={publications}
                totalCount={pagination.total}
                isSuperAdmin={isSuperAdmin}
            />

            <Tabs
                items={tabItems}
                value={activeTab}
                onChange={setActiveTab}
                variant="card"
                ariaLabel="Tab Pengajuan Publikasi"
            />

            {activeTab === "submit" && isAdminLtmnu ? (
                <PublicationFormView
                    eligibleMosques={eligibleMosques}
                    isLoadingMosques={isLoadingMosques}
                    isSubmitting={isSubmitting}
                    serverError={error}
                    onClearServerError={clearError}
                    onSubmit={async (payload) => {
                        const created = await submitPublication(payload);
                        if (created) {
                            notifyNotificationsChanged();
                            setActiveTab("list");
                            setPage(1);
                            await fetchPublications({ page: 1, limit: 10 });
                            router.refresh();
                        }
                    }}
                    onCancel={() => setActiveTab("list")}
                />
            ) : (
                <PublicationTableView
                    items={publications}
                    pagination={pagination}
                    isLoading={isLoading}
                    isSuperAdmin={isSuperAdmin}
                    search={search}
                    statusFilter={statusFilter}
                    overdueOnly={overdueOnly}
                    onSearchChange={(val) => {
                        setSearch(val);
                        setPage(1);
                    }}
                    onStatusFilterChange={(val) => {
                        setStatusFilter(val);
                        setPage(1);
                    }}
                    onOverdueOnlyChange={(val) => {
                        setOverdueOnly(val);
                        setPage(1);
                    }}
                    onPageChange={setPage}
                    onInspectPublication={(item) => {
                        handleOpenInspectionModal(item.id);
                    }}
                />
            )}

            <PublicationInspectionModal
                publication={selectedPublication}
                isOpen={isModalOpen}
                canReview={isSuperAdmin}
                isSubmitting={isSubmitting}
                serverError={error}
                onClose={handleCloseModal}
                onReview={async (payload) => {
                    if (!selectedPublication) return;
                    const updated = await reviewPublication(selectedPublication.id, payload);
                    if (updated) {
                        notifyNotificationsChanged();
                        await Promise.all([
                            fetchPublicationById(selectedPublication.id),
                            fetchPublications({
                                search: search || undefined,
                                status: statusFilter || undefined,
                                overdueOnly,
                                page,
                                limit: 10,
                            }),
                        ]);
                        router.refresh();
                    }
                }}
            />
        </div>
    );
}