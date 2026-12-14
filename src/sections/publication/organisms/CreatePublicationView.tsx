"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { usePublicationApi } from "@/modules/publication/presentation/hooks/usePublicationApi";
import { PublicationFormView } from "@/sections/publication/molecules/PublicationFormView";
import { Button } from "@/shared-ui/components/Button";

export function CreatePublicationView() {
    const router = useRouter();
    const {
        eligibleMosques,
        isLoadingMosques,
        isSubmitting,
        error,
        clearError,
        fetchEligibleMosques,
        submitPublication,
    } = usePublicationApi();

    useEffect(() => {
        void fetchEligibleMosques();
    }, [fetchEligibleMosques]);

    const handleNavigateBack = () => {
        router.push(APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST);
    };

    const handleSubmit = async (payload: {
        readonly mosqueId: string;
        readonly chronology: string;
        readonly files: readonly File[];
    }) => {
        const created = await submitPublication(payload);
        if (created) {
            router.push(APP_ROUTES.DASHBOARD_PUBLICATION_REQUEST);
            router.refresh();
        }
    };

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
                    Kembali ke Daftar Pengajuan Publikasi
                </Button>

                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Form Pengajuan Publikasi Masjid
                    </h1>
                    <p className="mt-1 text-sm text-slate-600">
                        Lampirkan minimal 1 dan maksimal 3 foto dokumentasi lapangan beserta kronologi lengkap.
                    </p>
                </div>
            </header>

            <PublicationFormView
                eligibleMosques={eligibleMosques}
                isLoadingMosques={isLoadingMosques}
                isSubmitting={isSubmitting}
                serverError={error}
                onClearServerError={clearError}
                onSubmit={handleSubmit}
                onCancel={handleNavigateBack}
            />
        </div>
    );
}