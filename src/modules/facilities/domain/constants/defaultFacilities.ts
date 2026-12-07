export interface DefaultFacilityItem {
  readonly category: string;
  readonly name: string;
  readonly unit: string;
}

export const FACILITY_CATEGORIES: readonly string[] = [
  "Bangunan & Ruang",
  "Fasilitas Ibadah",
  "Wudhu & Sanitasi",
  "Pendidikan & Dakwah",
  "Sosial & Pemberdayaan",
  "Teknologi & Digital",
  "Kebersihan & Lingkungan",
  "Aksesibilitas",
];

function cat(category: string, items: readonly [string, string][]): DefaultFacilityItem[] {
  return items.map(([name, unit]) => ({ category, name, unit }));
}

/**
 * 56 Default Mosque Facilities across 8 categories (requirement.md FR-04.1).
 */
export const DEFAULT_FACILITIES: readonly DefaultFacilityItem[] = [
  ...cat("Bangunan & Ruang", [
    ["Ruang Shalat Utama", "Ruang"],
    ["Serambi / Teras Masjid", "Ruang"],
    ["Ruang Shalat Perempuan", "Ruang"],
    ["Sekretariat Takmir / DKM", "Ruang"],
    ["Menara Masjid", "Unit"],
    ["Gudang Penyimpanan", "Ruang"],
    ["Area Parkir Kendaraan", "Unit"],
  ]),
  ...cat("Fasilitas Ibadah", [
    ["Mimbar Khutbah", "Unit"],
    ["Mihrab Imam", "Unit"],
    ["Karpet / Sajadah Masjid", "Set"],
    ["Mushaf Al-Qur'an", "Buah"],
    ["Mukena & Sarung Jamaah", "Set"],
    ["Pembatas Shaf (Hijab)", "Unit"],
    ["Jam Digital Waktu Shalat", "Unit"],
  ]),
  ...cat("Wudhu & Sanitasi", [
    ["Kran Wudhu Laki-laki", "Titik"],
    ["Kran Wudhu Perempuan", "Titik"],
    ["Toilet / Kamar Mandi Laki-laki", "Ruang"],
    ["Toilet / Kamar Mandi Perempuan", "Ruang"],
    ["Bak / Tandon Penampungan Air", "Unit"],
    ["Pompa Air / Sumur Bor", "Unit"],
    ["Cermin & Perlengkapan Kebersihan Wudhu", "Set"],
  ]),
  ...cat("Pendidikan & Dakwah", [
    ["Ruang Belajar TPQ / Madin", "Ruang"],
    ["Perpustakaan Masjid", "Ruang"],
    ["Papan Tulis & Alat Belajar", "Set"],
    ["Meja Mengaji / Rekal", "Buah"],
    ["Kitab Kuning & Referensi Aswaja", "Set"],
    ["Mading / Papan Informasi Dakwah", "Unit"],
    ["Aula Pertemuan / Majelis Taklim", "Ruang"],
  ]),
  ...cat("Sosial & Pemberdayaan", [
    ["Kotak Infak / Sedekah", "Buah"],
    ["Ruang Layanan ZISWAF / LAZISNU", "Ruang"],
    ["Perlengkapan Pemulasaraan Jenazah", "Set"],
    ["Keranda & Kain Penutup Jenazah", "Set"],
    ["Ambulans / Mobil Layanan Umat", "Unit"],
    ["Dapur Umum / Konsumsi Jamaah", "Ruang"],
    ["Koperasi / Etalase UMKM Masjid", "Unit"],
  ]),
  ...cat("Teknologi & Digital", [
    ["Sound System Dalam Ruang", "Set"],
    ["Pengeras Suara Menara (Horn)", "Unit"],
    ["Mikrofon Imam & Khatib", "Unit"],
    ["Koneksi Internet / Wi-Fi Masjid", "Titik"],
    ["Kamera CCTV Keamanan", "Unit"],
    ["Proyektor / Layar Presentasi", "Unit"],
    ["Perangkat Live Streaming / Dokumentasi", "Set"],
  ]),
  ...cat("Kebersihan & Lingkungan", [
    ["Tempat Sampah Terpilah", "Buah"],
    ["Mesin Penghisap Debu (Vacuum Cleaner)", "Unit"],
    ["Peralatan Kebersihan Harian", "Set"],
    ["Taman / Ruang Terbuka Hijau", "Unit"],
    ["Sistem Drainase / Biopori Air Hujan", "Titik"],
    ["Alat Pemadam Api Ringan (APAR)", "Unit"],
    ["Kotak P3K Standar", "Set"],
  ]),
  ...cat("Aksesibilitas", [
    ["Jalur Landai (Ramp) Kursi Roda", "Unit"],
    ["Kursi Shalat Lansia / Disabilitas", "Buah"],
    ["Toilet Ramah Disabilitas / Lansia", "Ruang"],
    ["Pegangan Tangan (Handrail) Tangga", "Set"],
    ["Penanda Arah & Papan Nama Jelas", "Unit"],
    ["Rak Sepatu / Sandal Tertata", "Unit"],
    ["Penerangan Halaman & Akses Malam", "Titik"],
  ]),
];
