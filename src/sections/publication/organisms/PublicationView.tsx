"use client";

import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { PublicationStatus, UserRole } from "@/libs/enums";
import { usePublicationApi } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationHeroView } from "@/sections/publication/molecules/PublicationHeroView";
import { PublicationInspectionModal } from "@/sections/publication/molecules/PublicationInspectionModal";
import { PublicationTableView } from "@/sections/publication/molecules/PublicationTableView";
import { Button } from "@/shared-ui/components/Button";

interface PublicationViewProps {
    readonly role: UserRole;
}

export function PublicationView({ role }: PublicationViewProps) {
    const router = useRouter();
    const {
        publications,
        selectedPublication,
        pagination,
        isLoading,
        isSubmitting,
        error,
        fetchPublications,
        fetchPublicationById,
        reviewPublication,
        resetSelectedPublication,
    } = usePublicationApi();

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

    const isSuperAdmin = role === "SUPER_ADMIN";
    const isAdminLtmnu = role === "ADMIN_LTMNU";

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

                {isAdminLtmnu ? (
                    <Button
                        type="button"
                        variant="primary"
                        leftIcon={Plus}
                        onClick={() => router.push("/dashboard/publication-request/create")}
                    >
                        Ajukan Publikasi Baru
                    </Button>
                ) : null}
            </header>

            {error && !isModalOpen ? (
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