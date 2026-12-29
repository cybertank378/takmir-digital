import { APP_VERSION } from "@/libs/appVersion";

export interface ReleaseNoteConfig {
  readonly version: string;
  readonly title: string;
  readonly releasedAt: string;
  readonly highlights: readonly string[];
}

export const CURRENT_RELEASE_NOTES: ReleaseNoteConfig = {
  version: APP_VERSION,
  title: "Pembaruan Aplikasi TakmirDigital v2.0.0",
  releasedAt: "Desember 2026",
  highlights: [
    "Simpan draf otomatis (IndexedDB) pada seluruh form Pengurus Masjid agar data aman saat offline atau refresh.",
    "Peningkatan UI/UX mobile: Wizard Stepper registrasi, tombol lihat & indikator password, serta layer modal di atas navigasi bawah.",
    "Perbaikan tata letak kartu, perataan tombol, dan ukuran huruf pada Pusat Bantuan & Panduan.",
    "Pembatasan wilayah tugas per kecamatan untuk Admin LTMNU dan penerbitan kode LTMNU setelah lolos verifikasi.",
    "Audit log aktivitas autentikasi, rate limiting, serta popup & footer versi aplikasi.",
  ],
};
