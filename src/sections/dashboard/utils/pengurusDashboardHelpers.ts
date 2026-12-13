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

const ACTIVITY_ACTION_LABELS: Readonly<Record<string, string>> = {
    AUTH_DEV_QUICK_LOGIN: "Masuk ke Akun (Mode Pengembangan)",
    AUTH_LOGIN_SUCCESS: "Masuk ke Akun",
    AUTH_LOGIN_FAILED: "Percobaan Masuk Gagal",
    AUTH_LOGOUT: "Keluar dari Akun",
    AUTH_REGISTER_PENGURUS: "Pendaftaran Akun Pengurus Masjid",
    AUTH_VERIFY_EMAIL_SUCCESS: "Verifikasi Email Berhasil",
    AUTH_VERIFY_EMAIL_FAILED: "Verifikasi Email Gagal",
    AUTH_PASSWORD_RESET_REQUESTED: "Permintaan Atur Ulang Kata Sandi",
    MOSQUE_PROFILE_UPDATED: "Memperbarui Profil Masjid",
    MOSQUE_PROFILE_UPDATE_FORBIDDEN: "Akses Ubah Profil Ditolak",
    MOSQUE_DOCUMENT_UPLOADED: "Mengunggah Dokumen Masjid",
    MOSQUE_VERIFICATION_SUBMITTED: "Mengajukan Verifikasi Masjid",
    MOSQUE_REVIEW_STARTED: "Pemeriksaan Verifikasi Dimulai",
    MOSQUE_PUBLICATION_REQUESTED: "Mengajukan Publikasi Portal",
    MOSQUE_QR_STICKER_ISSUED: "Kartu & Stiker QR Masjid Diterbitkan",
    TAKMIR_CREATED: "Menambahkan Data Takmir",
    TAKMIR_UPDATED: "Memperbarui Data Takmir",
    TAKMIR_SOFT_DELETED: "Menghapus Data Takmir",
    TAKMIR_STATUS_TOGGLED: "Mengubah Status Aktif Takmir",
    TAKMIR_NU_AMANAH_ADDED: "Menambahkan Riwayat Amanah NU",
    TAKMIR_NU_AMANAH_DELETED: "Menghapus Riwayat Amanah NU",
    FACILITIES_DEFAULTS_INITIALIZED: "Inisialisasi 56 Fasilitas Bawaan",
    FACILITY_CREATED: "Menambahkan Data Fasilitas",
    FACILITY_UPDATED: "Memperbarui Data Fasilitas",
    FACILITY_SOFT_DELETED: "Menghapus Data Fasilitas",
    ACTIVITY_ASSESSMENT_SAVED: "Menyimpan Asesmen Kegiatan Masjid",
    BRANDING_REQUEST_SUBMITTED: "Mengajukan Publikasi, QR-LTMNU, atau Papanisasi",
    BRANDING_REQUEST_PROCESSED: "Pengajuan Publikasi / QR / Papanisasi Diproses",
    PAPANISASI_REQUEST_SUBMITTED: "Mengajukan Papanisasi (Plang Masjid)",
    PAPANISASI_REQUEST_DISETUJUI: "Pengajuan Papanisasi Disetujui",
    PAPANISASI_REQUEST_PERLU_REVISI: "Pengajuan Papanisasi Perlu Revisi",
    PAPANISASI_REQUEST_DITOLAK: "Pengajuan Papanisasi Ditolak",
    ADMIN_CREATE_ACCOUNT: "Akun Pengguna Dibuat",
    ADMIN_UPDATE_ACCOUNT: "Akun Pengguna Diperbarui",
    ADMIN_DELETE_ACCOUNT: "Akun Pengguna Dinonaktifkan",
    SYSTEM_CHECK: "Pemeriksaan Sistem",
    SYSTEM_SEED: "Inisialisasi Data Sistem",
};

export function formatActivityActionLabel(action: string): string {
    const trimmed = action.trim();
    if (!trimmed) return "Aktivitas Sistem";

    const mapped = ACTIVITY_ACTION_LABELS[trimmed];
    if (mapped) return mapped;

    return trimmed
        .toLowerCase()
        .split("_")
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}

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