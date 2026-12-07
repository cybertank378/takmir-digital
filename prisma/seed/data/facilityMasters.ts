export interface FacilityMasterSeedItem {
  readonly code: string;
  readonly category: string;
  readonly name: string;
  readonly defaultUnit: string;
  readonly sortOrder: number;
}

function buildCategory(
  category: string,
  items: readonly [string, string, string][],
  startOrder: number,
): FacilityMasterSeedItem[] {
  return items.map(([code, name, defaultUnit], index) => ({
    code,
    category,
    name,
    defaultUnit,
    sortOrder: startOrder + index,
  }));
}

/**
 * 56 Master Facilities across 8 categories (requirement.md FR-04.1).
 */
export const FACILITY_MASTER_SEED_ITEMS: readonly FacilityMasterSeedItem[] = [
  ...buildCategory(
    "Bangunan & Ruang",
    [
      ["FAC-01", "Ruang Shalat Utama", "Ruang"],
      ["FAC-02", "Serambi / Teras Masjid", "Ruang"],
      ["FAC-03", "Ruang Shalat Perempuan", "Ruang"],
      ["FAC-04", "Sekretariat Takmir / DKM", "Ruang"],
      ["FAC-05", "Menara Masjid", "Unit"],
      ["FAC-06", "Gudang Penyimpanan", "Ruang"],
      ["FAC-07", "Area Parkir Kendaraan", "Unit"],
    ],
    1,
  ),
  ...buildCategory(
    "Fasilitas Ibadah",
    [
      ["FAC-08", "Mimbar Khutbah", "Unit"],
      ["FAC-09", "Mihrab Imam", "Unit"],
      ["FAC-10", "Karpet / Sajadah Masjid", "Set"],
      ["FAC-11", "Mushaf Al-Qur'an", "Buah"],
      ["FAC-12", "Mukena & Sarung Jamaah", "Set"],
      ["FAC-13", "Pembatas Shaf (Hijab)", "Unit"],
      ["FAC-14", "Jam Digital Waktu Shalat", "Unit"],
    ],
    8,
  ),
  ...buildCategory(
    "Wudhu & Sanitasi",
    [
      ["FAC-15", "Kran Wudhu Laki-laki", "Titik"],
      ["FAC-16", "Kran Wudhu Perempuan", "Titik"],
      ["FAC-17", "Toilet / Kamar Mandi Laki-laki", "Ruang"],
      ["FAC-18", "Toilet / Kamar Mandi Perempuan", "Ruang"],
      ["FAC-19", "Bak / Tandon Penampungan Air", "Unit"],
      ["FAC-20", "Pompa Air / Sumur Bor", "Unit"],
      ["FAC-21", "Cermin & Perlengkapan Kebersihan Wudhu", "Set"],
    ],
    15,
  ),
  ...buildCategory(
    "Pendidikan & Dakwah",
    [
      ["FAC-22", "Ruang Belajar TPQ / Madin", "Ruang"],
      ["FAC-23", "Perpustakaan Masjid", "Ruang"],
      ["FAC-24", "Papan Tulis & Alat Belajar", "Set"],
      ["FAC-25", "Meja Mengaji / Rekal", "Buah"],
      ["FAC-26", "Kitab Kuning & Referensi Aswaja", "Set"],
      ["FAC-27", "Mading / Papan Informasi Dakwah", "Unit"],
      ["FAC-28", "Aula Pertemuan / Majelis Taklim", "Ruang"],
    ],
    22,
  ),
  ...buildCategory(
    "Sosial & Pemberdayaan",
    [
      ["FAC-29", "Kotak Infak / Sedekah", "Buah"],
      ["FAC-30", "Ruang Layanan ZISWAF / LAZISNU", "Ruang"],
      ["FAC-31", "Perlengkapan Pemulasaraan Jenazah", "Set"],
      ["FAC-32", "Keranda & Kain Penutup Jenazah", "Set"],
      ["FAC-33", "Ambulans / Mobil Layanan Umat", "Unit"],
      ["FAC-34", "Dapur Umum / Konsumsi Jamaah", "Ruang"],
      ["FAC-35", "Koperasi / Etalase UMKM Masjid", "Unit"],
    ],
    29,
  ),
  ...buildCategory(
    "Teknologi & Digital",
    [
      ["FAC-36", "Sound System Dalam Ruang", "Set"],
      ["FAC-37", "Pengeras Suara Menara (Horn)", "Unit"],
      ["FAC-38", "Mikrofon Imam & Khatib", "Unit"],
      ["FAC-39", "Koneksi Internet / Wi-Fi Masjid", "Titik"],
      ["FAC-40", "Kamera CCTV Keamanan", "Unit"],
      ["FAC-41", "Proyektor / Layar Presentasi", "Unit"],
      ["FAC-42", "Perangkat Live Streaming / Dokumentasi", "Set"],
    ],
    36,
  ),
  ...buildCategory(
    "Kebersihan & Lingkungan",
    [
      ["FAC-43", "Tempat Sampah Terpilah", "Buah"],
      ["FAC-44", "Mesin Penghisap Debu (Vacuum Cleaner)", "Unit"],
      ["FAC-45", "Peralatan Kebersihan Harian", "Set"],
      ["FAC-46", "Taman / Ruang Terbuka Hijau", "Unit"],
      ["FAC-47", "Sistem Drainase / Biopori Air Hujan", "Titik"],
      ["FAC-48", "Alat Pemadam Api Ringan (APAR)", "Unit"],
      ["FAC-49", "Kotak P3K Standar", "Set"],
    ],
    43,
  ),
  ...buildCategory(
    "Aksesibilitas",
    [
      ["FAC-50", "Jalur Landai (Ramp) Kursi Roda", "Unit"],
      ["FAC-51", "Kursi Shalat Lansia / Disabilitas", "Buah"],
      ["FAC-52", "Toilet Ramah Disabilitas / Lansia", "Ruang"],
      ["FAC-53", "Pegangan Tangan (Handrail) Tangga", "Set"],
      ["FAC-54", "Penanda Arah & Papan Nama Jelas", "Unit"],
      ["FAC-55", "Rak Sepatu / Sandal Tertata", "Unit"],
      ["FAC-56", "Penerangan Halaman & Akses Malam", "Titik"],
    ],
    50,
  ),
];
