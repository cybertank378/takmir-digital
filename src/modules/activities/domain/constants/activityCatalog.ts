import type {
  ActivityQuestionDefinition,
  ActivitySectionCode,
  ActivitySectionDefinition,
} from "@/modules/activities/domain/types/ActivityTypes";

export const ACTIVITY_SECTIONS: readonly ActivitySectionDefinition[] = [
  {
    code: "A",
    title: "Bidang A — Kelembagaan dan Ekonomi Masjid",
    description: "Tata kelola organisasi, transparansi keuangan, dan pemberdayaan ekonomi umat.",
  },
  {
    code: "B",
    title: "Bidang B — Dakwah dan Pendidikan",
    description: "Shalat berjamaah, majelis taklim, TPQ/Madin, kajian Aswaja, dan dakwah digital.",
  },
  {
    code: "C",
    title: "Bidang C — Sosial dan Kemasyarakatan",
    description: "Pengelolaan ZISWAF, santunan dhuafa/yatim, layanan jenazah, dan bakti sosial.",
  },
  {
    code: "D",
    title: "Bidang D — Kepemudaan dan Kaderisasi",
    description: "Remaja masjid, kaderisasi pemuda Aswaja, dan pelibatan generasi muda.",
  },
  {
    code: "E",
    title: "Bidang E — Tradisi, Seni, dan Kebudayaan Islam",
    description: "Pelestarian amaliah Aswaja, PHBI, haul masayikh, dan seni budaya Islami.",
  },
  {
    code: "F",
    title: "Bidang F — Keagamaan dan Keahlian Khusus",
    description: "Kompetensi imam/khatib, layanan konsultasi keagamaan, dan pelatihan LTMNU.",
  },
  {
    code: "G",
    title: "Bidang G — Lingkungan dan Kesiapsiagaan",
    description:
      "Kebersihan, ramah lingkungan, aksesibilitas lansia/disabilitas, dan tanggap darurat.",
  },
];

/**
 * 28 Activity Indicators across 7 Bidang (A-G) from requirement.md FR-05.1.
 */
export const ACTIVITY_QUESTIONS: readonly ActivityQuestionDefinition[] = [
  // Bidang A (3)
  {
    sectionCode: "A",
    questionCode: "A1",
    label: "Memiliki struktur kepengurusan takmir yang aktif dan terdokumentasi dengan SK resmi",
    sortOrder: 1,
  },
  {
    sectionCode: "A",
    questionCode: "A2",
    label:
      "Menyelenggarakan pencatatan dan pelaporan keuangan masjid secara berkala dan transparan",
    sortOrder: 2,
  },
  {
    sectionCode: "A",
    questionCode: "A3",
    label: "Memiliki program pemberdayaan ekonomi umat, koperasi, atau unit usaha produktif masjid",
    sortOrder: 3,
  },
  // Bidang B (7)
  {
    sectionCode: "B",
    questionCode: "B1",
    label: "Menyelenggarakan shalat fardhu lima waktu berjamaah secara rutin",
    sortOrder: 4,
  },
  {
    sectionCode: "B",
    questionCode: "B2",
    label: "Menyelenggarakan pengajian atau majelis taklim rutin minimal seminggu sekali",
    sortOrder: 5,
  },
  {
    sectionCode: "B",
    questionCode: "B3",
    label: "Menyelenggarakan pendidikan Al-Qur'an (TPQ/TPA/Madrasah Diniyah) bagi anak-anak",
    sortOrder: 6,
  },
  {
    sectionCode: "B",
    questionCode: "B4",
    label: "Menyelenggarakan kajian kitab kuning atau pendalaman fikih Aswaja",
    sortOrder: 7,
  },
  {
    sectionCode: "B",
    questionCode: "B5",
    label: "Menyelenggarakan majelis taklim khusus muslimat atau jamaah perempuan",
    sortOrder: 8,
  },
  {
    sectionCode: "B",
    questionCode: "B6",
    label: "Menyediakan layanan bimbingan baca tulis Al-Qur'an bagi jamaah dewasa",
    sortOrder: 9,
  },
  {
    sectionCode: "B",
    questionCode: "B7",
    label: "Memanfaatkan media digital atau papan informasi untuk penyebaran materi dakwah",
    sortOrder: 10,
  },

  {
    sectionCode: "B",
    questionCode: "B8",
    label: "Pengajian tasawuf dan Pembinaan Ketarekatan",
    sortOrder: 11,
  },

  // Bidang C (5)
  {
    sectionCode: "C",
    questionCode: "C1",
    label: "Mengelola pengumpulan dan penyaluran zakat, infak, sedekah, dan wakaf (ZISWAF)",
    sortOrder: 11,
  },
  {
    sectionCode: "C",
    questionCode: "C2",
    label: "Memiliki program santunan rutin untuk fakir miskin, dhuafa, atau anak yatim",
    sortOrder: 12,
  },
  {
    sectionCode: "C",
    questionCode: "C3",
    label: "Menyediakan layanan atau tim pemulasaraan jenazah bagi warga sekitar",
    sortOrder: 13,
  },
  {
    sectionCode: "C",
    questionCode: "C4",
    label: "Menyelenggarakan kegiatan bakti sosial atau layanan kesehatan masyarakat",
    sortOrder: 14,
  },
  {
    sectionCode: "C",
    questionCode: "C5",
    label: "Menjalin koordinasi aktif dengan pengurus RT/RW, kelurahan, dan tokoh masyarakat",
    sortOrder: 15,
  },
  // Bidang D (3)
  {
    sectionCode: "D",
    questionCode: "D1",
    label: "Memiliki organisasi atau kepengurusan remaja masjid yang aktif",
    sortOrder: 16,
  },
  {
    sectionCode: "D",
    questionCode: "D2",
    label: "Menyelenggarakan kegiatan pembinaan kepemimpinan dan kaderisasi pemuda Aswaja",
    sortOrder: 17,
  },
  {
    sectionCode: "D",
    questionCode: "D3",
    label: "Melibatkan pemuda dalam kepanitiaan hari besar Islam dan pengelolaan digital masjid",
    sortOrder: 18,
  },
  // Bidang E (3)
  {
    sectionCode: "E",
    questionCode: "E1",
    label: "Melestarikan amaliah Aswaja seperti tahlilan, yasinan, istighatsah, dan manaqib",
    sortOrder: 19,
  },
  {
    sectionCode: "E",
    questionCode: "E2",
    label: "Menyelenggarakan peringatan Maulid Nabi, Isra Mi'raj, dan Haul Masayikh",
    sortOrder: 20,
  },
  {
    sectionCode: "E",
    questionCode: "E3",
    label: "Membina kelompok seni budaya Islami seperti hadrah, marawis, atau qasidah",
    sortOrder: 21,
  },
  // Bidang F (3)
  {
    sectionCode: "F",
    questionCode: "F1",
    label: "Memiliki imam rawatib dan khatib tetap yang memenuhi kompetensi keilmuan Aswaja",
    sortOrder: 22,
  },
  {
    sectionCode: "F",
    questionCode: "F2",
    label: "Menyediakan layanan konsultasi keagamaan, keluarga sakinah, atau bahtsul masail warga",
    sortOrder: 23,
  },
  {
    sectionCode: "F",
    questionCode: "F3",
    label: "Mengirimkan pengurus atau imam mengikuti pelatihan/sertifikasi LTMNU",
    sortOrder: 24,
  },
  // Bidang G (4)
  {
    sectionCode: "G",
    questionCode: "G1",
    label: "Menjaga kebersihan ruang shalat, tempat wudhu, dan toilet masjid secara terjadwal",
    sortOrder: 25,
  },
  {
    sectionCode: "G",
    questionCode: "G2",
    label:
      "Menerapkan pengelolaan sampah, penghematan air/listrik, atau penghijauan halaman masjid",
    sortOrder: 26,
  },
  {
    sectionCode: "G",
    questionCode: "G3",
    label: "Menyediakan fasilitas ramah lansia dan penyandang disabilitas",
    sortOrder: 27,
  },
  {
    sectionCode: "G",
    questionCode: "G4",
    label: "Memiliki kesiapsiagaan darurat (APAR, kotak P3K, atau posko tanggap bencana warga)",
    sortOrder: 28,
  },
];

const QUESTION_MAP = new Map<string, ActivityQuestionDefinition>(
  ACTIVITY_QUESTIONS.map((q) => [q.questionCode, q]),
);

export function findActivityQuestion(questionCode: string): ActivityQuestionDefinition | undefined {
  return QUESTION_MAP.get(questionCode.trim().toUpperCase());
}

export function getQuestionsBySection(
  sectionCode: ActivitySectionCode,
): readonly ActivityQuestionDefinition[] {
  return ACTIVITY_QUESTIONS.filter((q) => q.sectionCode === sectionCode);
}
