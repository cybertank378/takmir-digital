import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";

export interface DashboardTrackingStep {
    readonly label: string;
    readonly sub: string;
    readonly done: boolean;
    readonly active: boolean;
}

const VERIFICATION_STATUS_LABELS: Record<string, string> = {
    BELUM_MENGISI: "Belum Mengisi",
    DRAFT: "Draf",
    DIAJUKAN: "Diajukan",
    DALAM_PEMERIKSAAN: "Dalam Pemeriksaan",
    PERLU_REVISI: "Perlu Revisi",
    DIREKOMENDASIKAN: "Direkomendasikan LTMNU",
    TERVERIFIKASI: "Terverifikasi",
    DITOLAK: "Ditolak",
    NONAKTIF: "Nonaktif",
};

const REVISABLE_STATUSES = new Set(["BELUM_MENGISI", "DRAFT", "PERLU_REVISI", "DITOLAK"]);

export function formatVerificationStatus(status: string): string {
    return VERIFICATION_STATUS_LABELS[status] ?? status;
}

export function canSubmitVerification(status: string): boolean {
    return REVISABLE_STATUSES.has(status);
}

export function canRequestPublication(dashboard: PengurusDashboardDTO): boolean {
    return (
        dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI &&
        (dashboard.publicationStatus === PublicationStatus.BELUM_DIAJUKAN ||
            dashboard.publicationStatus === PublicationStatus.DITOLAK)
    );
}

export function isWaitingPublicationApproval(dashboard: PengurusDashboardDTO): boolean {
    return (
        dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI &&
        dashboard.publicationStatus === PublicationStatus.MENUNGGU_PERSETUJUAN
    );
}

export function buildDashboardTrackingSteps(
    dashboard: PengurusDashboardDTO,
): readonly DashboardTrackingStep[] {
    const isSubmittedOrBeyond = !REVISABLE_STATUSES.has(dashboard.verificationStatus);
    const isRecommendedOrVerified =
        dashboard.verificationStatus === VerificationStatus.DIREKOMENDASIKAN ||
        dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI;
    const isVerified = dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI;
    const isPublicationApproved = dashboard.publicationStatus === PublicationStatus.DISETUJUI;
    const isWaitingPub = dashboard.publicationStatus === PublicationStatus.MENUNGGU_PERSETUJUAN;

    const step1Done = dashboard.completionPercentage >= 50;
    const step2Done = isSubmittedOrBeyond;
    const step3Done = isRecommendedOrVerified;
    const step4Done = isVerified;
    const step5Done = isVerified && (isWaitingPub || isPublicationApproved);
    const step6Done = isVerified && isPublicationApproved;

    return [
        {
            label: "Pengisian Data",
            sub: step1Done ? "Data dasar terisi" : "Menunggu data",
            done: step1Done,
            active: !step1Done,
        },
        {
            label: "Pengajuan",
            sub: step2Done ? "Sudah diajukan" : "Menunggu pengajuan",
            done: step2Done,
            active: step1Done && !step2Done,
        },
        {
            label: "Verifikasi Online",
            sub: step3Done ? "Direkomendasikan" : "Menunggu verifikasi LTMNU",
            done: step3Done,
            active: step2Done && !step3Done,
        },
        {
            label: "Terverifikasi",
            sub: step4Done ? "Selesai" : "Menunggu persetujuan",
            done: step4Done,
            active: step3Done && !step4Done,
        },
        {
            label: "Verifikasi Lapangan",
            sub: step5Done ? "Kunjungan" : "Menunggu kunjungan",
            done: step5Done,
            active: step4Done && !step5Done,
        },
        {
            label: "Publikasi",
            sub: step6Done ? "Selesai" : "Menunggu publikasi",
            done: step6Done,
            active: step5Done && !step6Done,
        },
    ];
}