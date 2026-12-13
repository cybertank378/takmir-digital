"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import type { UserRole } from "@/libs/enums";
import { usePublicationApi } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationDetailCard } from "@/sections/publication/molecules/PublicationDetailCard";
import { PublicationVisitEvidenceCard } from "@/sections/publication/molecules/PublicationVisitEvidenceCard";
import { Button } from "@/shared-ui/components/Button";

interface PublicationDetailViewProps {
    readonly publicationId: string;
    readonly role: UserRole;
}

export function PublicationDetailView({
    publicationId,
    role,
}: PublicationDetailViewProps) {
    const router = useRouter();
    const {
        selectedPublication,
        isLoading,
        isSubmitting,
        error,
        fetchPublicationById,
        reviewPublication,
    } = usePublicationApi();

    useEffect(() => {
        void fetchPublicationById(publicationId);
    }, [fetchPublicationById, publicationId]);

    const handleNavigateBack = () => {
        router.push(APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST);
    };

    const isSuperAdmin = role === "SUPER_ADMIN";

    return (
        <div className="space-y-6">
            <header className="space-y-2">
                <Button
                    type="button"
                    variant="ghost"
                    color="primary"
                    size="sm"
                    leftIcon={ArrowLeft}
                    onClick={handleNavigateBack}
                    className="px-0 hover:bg-transparent hover:underline"
                >
                    Kembali ke Daftar Publikasi
                </Button>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        {isSuperAdmin
                            ? "Detail & Validasi Pengajuan Publikasi"
                            : "Detail Pengajuan Publikasi"}
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        {isSuperAdmin
                            ? "Periksa dokumentasi foto bukti, kronologi lapangan, dan tentukan keputusan publikasi."
                            : "Pantau status validasi, target SLA 24 jam, dan catatan keputusan dari SuperAdmin."}
                    </p>
                </div>
            </header>

            {isLoading && !selectedPublication ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                    Memuat detail pengajuan publikasi...
                </div>
            ) : !selectedPublication ? (
                <div
                    role="alert"
                    className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
                >
                    {error ?? "Data pengajuan publikasi tidak ditemukan."}
                </div>
            ) : (
                <div className="space-y-6">
                    <PublicationVisitEvidenceCard
                        chronology={selectedPublication.chronology}
                        evidences={selectedPublication.evidences ?? []}
                        submittedByName={selectedPublication.submittedByName}
                        submittedAt={selectedPublication.submittedAt}
                        slaDueAt={selectedPublication.slaDueAt}
                    />

                    <PublicationDetailCard
                        publication={selectedPublication}
                        canReview={isSuperAdmin}
                        isSubmitting={isSubmitting}
                        serverError={error}
                        onReview={async (payload) => {
                            const updated = await reviewPublication(publicationId, payload);
                            if (updated) {
                                await fetchPublicationById(publicationId);
                                router.refresh();
                            }
                        }}
                    />
                </div>
            )}
        </div>
    );
}