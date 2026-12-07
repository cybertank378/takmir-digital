export interface ActivityIndicatorSeedItem {
  readonly sectionCode: "A" | "B" | "C" | "D" | "E" | "F" | "G";
  readonly sectionTitle: string;
  readonly questionCode: string;
  readonly label: string;
  readonly sortOrder: number;
}

/**
 * 28 Activity Indicators across 7 Bidang (A-G) from requirement.md FR-05.1.
 */
export const ACTIVITY_INDICATORS: readonly ActivityIndicatorSeedItem[] = [
  // Bidang A: Kelembagaan dan Ekonomi Masjid (3 indikator)
  {
    sectionCode: "A",
    sectionTitle: "Kelembagaan dan Ekonomi Masjid",
    questionCode: "A1",
    label: "Memiliki struktur kepengurusan takmir yang aktif dan terdokumentasi dengan SK resmi",
    sortOrder: 1,
  },
  {
    sectionCode: "A",
    sectionTitle: "Kelembagaan dan Ekonomi Masjid",
    questionCode: "A2",
    label:
      "Menyelenggarakan pencatatan dan pelaporan keuangan masjid secara berkala dan transparan",
    sortOrder: 2,
  },
  {
    sectionCode: "A",
    sectionTitle: "Kelembagaan dan Ekonomi Masjid",
    questionCode: "A3",
    label: "Memiliki program pemberdayaan ekonomi umat, koperasi, atau unit usaha produktif masjid",
    sortOrder: 3,
  },

  // Bidang B: Dakwah dan Pendidikan (7 indikator)
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B1",
    label: "Menyelenggarakan shalat fardhu lima waktu berjamaah secara rutin",
    sortOrder: 4,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B2",
    label: "Menyelenggarakan pengajian atau majelis taklim rutin minimal seminggu sekali",
    sortOrder: 5,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B3",
    label: "Menyelenggarakan pendidikan Al-Qur'an (TPQ/TPA/Madrasah Diniyah) bagi anak-anak",
    sortOrder: 6,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B4",
    label: "Menyelenggarakan kajian kitab kuning atau pendalaman fikih Aswaja",
    sortOrder: 7,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B5",
    label: "Menyelenggarakan majelis taklim khusus muslimat atau jamaah perempuan",
    sortOrder: 8,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B6",
    label: "Menyediakan layanan bimbingan baca tulis Al-Qur'an bagi jamaah dewasa",
    sortOrder: 9,
  },
  {
    sectionCode: "B",
    sectionTitle: "Dakwah dan Pendidikan",
    questionCode: "B7",
    label: "Memanfaatkan media digital atau papan informasi untuk penyebaran materi dakwah",
    sortOrder: 10,
  },

  // Bidang C: Sosial dan Kemasyarakatan (5 indikator)
  {
    sectionCode: "C",
    sectionTitle: "Sosial dan Kemasyarakatan",
    questionCode: "C1",
    label: "Mengelola pengumpulan dan penyaluran zakat, infak, sedekah, dan wakaf (ZISWAF)",
    sortOrder: 11,
  },
  {
    sectionCode: "C",
    sectionTitle: "Sosial dan Kemasyarakatan",
    questionCode: "C2",
    label: "Memiliki program santunan rutin untuk fakir miskin, dhuafa, atau anak yatim",
    sortOrder: 12,
  },
  {
    sectionCode: "C",
    sectionTitle: "Sosial dan Kemasyarakatan",
    questionCode: "C3",
    label: "Menyediakan layanan atau tim pemulasaraan jenazah bagi warga sekitar",
    sortOrder: 13,
  },
  {
    sectionCode: "C",
    sectionTitle: "Sosial dan Kemasyarakatan",
    questionCode: "C4",
    label: "Menyelenggarakan kegiatan bakti sosial atau layanan kesehatan masyarakat",
    sortOrder: 14,
  },
  {
    sectionCode: "C",
    sectionTitle: "Sosial dan Kemasyarakatan",
    questionCode: "C5",
    label: "Menjalin koordinasi aktif dengan pengurus RT/RW, kelurahan, dan tokoh masyarakat",
    sortOrder: 15,
  },

  // Bidang D: Kepemudaan dan Kaderisasi (3 indikator)
  {
    sectionCode: "D",
    sectionTitle: "Kepemudaan dan Kaderisasi",
    questionCode: "D1",
    label: "Memiliki organisasi atau kepengurusan remaja masjid yang aktif",
    sortOrder: 16,
  },
  {
    sectionCode: "D",
    sectionTitle: "Kepemudaan dan Kaderisasi",
    questionCode: "D2",
    label: "Menyelenggarakan kegiatan pembinaan kepemimpinan dan kaderisasi pemuda Aswaja",
    sortOrder: 17,
  },
  {
    sectionCode: "D",
    sectionTitle: "Kepemudaan dan Kaderisasi",
    questionCode: "D3",
    label: "Melibatkan pemuda dalam kepanitiaan hari besar Islam dan pengelolaan digital masjid",
    sortOrder: 18,
  },

  // Bidang E: Tradisi, Seni, dan Kebudayaan Islam (3 indikator)
  {
    sectionCode: "E",
    sectionTitle: "Tradisi, Seni, dan Kebudayaan Islam",
    questionCode: "E1",
    label: "Melestarikan amaliah Aswaja seperti tahlilan, yasinan, istighatsah, dan manaqib",
    sortOrder: 19,
  },
  {
    sectionCode: "E",
    sectionTitle: "Tradisi, Seni, dan Kebudayaan Islam",
    questionCode: "E2",
    label: "Menyelenggarakan peringatan Maulid Nabi, Isra Mi'raj, dan Haul Masayikh",
    sortOrder: 20,
  },
  {
    sectionCode: "E",
    sectionTitle: "Tradisi, Seni, dan Kebudayaan Islam",
    questionCode: "E3",
    label: "Membina kelompok seni budaya Islami seperti hadrah, marawis, atau qasidah",
    sortOrder: 21,
  },

  // Bidang F: Keagamaan dan Keahlian Khusus (3 indikator)
  {
    sectionCode: "F",
    sectionTitle: "Keagamaan dan Keahlian Khusus",
    questionCode: "F1",
    label: "Memiliki imam rawatib dan khatib tetap yang memenuhi kompetensi keilmuan Aswaja",
    sortOrder: 22,
  },
  {
    sectionCode: "F",
    sectionTitle: "Keagamaan dan Keahlian Khusus",
    questionCode: "F2",
    label: "Menyediakan layanan konsultasi keagamaan, keluarga sakinah, atau bahtsul masail warga",
    sortOrder: 23,
  },
  {
    sectionCode: "F",
    sectionTitle: "Keagamaan dan Keahlian Khusus",
    questionCode: "F3",
    label: "Mengirimkan pengurus atau imam mengikuti pelatihan/sertifikasi LTMNU",
    sortOrder: 24,
  },

  // Bidang G: Lingkungan dan Kesiapsiagaan (4 indikator)
  {
    sectionCode: "G",
    sectionTitle: "Lingkungan dan Kesiapsiagaan",
    questionCode: "G1",
    label: "Menjaga kebersihan ruang shalat, tempat wudhu, dan toilet masjid secara terjadwal",
    sortOrder: 25,
  },
  {
    sectionCode: "G",
    sectionTitle: "Lingkungan dan Kesiapsiagaan",
    questionCode: "G2",
    label:
      "Menerapkan pengelolaan sampah, penghematan air/listrik, atau penghijauan halaman masjid",
    sortOrder: 26,
  },
  {
    sectionCode: "G",
    sectionTitle: "Lingkungan dan Kesiapsiagaan",
    questionCode: "G3",
    label: "Menyediakan fasilitas ramah lansia dan penyandang disabilitas",
    sortOrder: 27,
  },
  {
    sectionCode: "G",
    sectionTitle: "Lingkungan dan Kesiapsiagaan",
    questionCode: "G4",
    label: "Memiliki kesiapsiagaan darurat (APAR, kotak P3K, atau posko tanggap bencana warga)",
    sortOrder: 28,
  },
];
