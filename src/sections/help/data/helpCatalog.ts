export interface HelpArticle {
  readonly id: string;
  readonly category: string;
  readonly title: string;
  readonly summary: string;
  readonly steps: readonly string[];
}

export interface HelpFaqItem {
  readonly id: string;
  readonly question: string;
  readonly answer: string;
}

export interface HelpDocumentLink {
  readonly title: string;
  readonly description: string;
  readonly format: string;
}

export const HELP_CATEGORIES: readonly string[] = [
  "Akun & Keamanan",
  "Profil Masjid 5 Tahap",
  "Data Pengurus & Amanah NU",
  "Fasilitas & QR/Plang",
  "Asesmen Kegiatan 7 Bidang",
  "Verifikasi & Publikasi",
];

export const HELP_ARTICLES: readonly HelpArticle[] = [
  {
    id: "art-1",
    category: "Akun & Keamanan",
    title: "Cara Mendaftar & Memverifikasi Email OTP 6 Digit",
    summary: "Panduan registrasi pengurus masjid hingga aktivasi akun melalui kode OTP.",
    steps: [
      "Buka halaman Daftar Pengurus dan isi data pengurus, password minimal 12 karakter, serta lokasi kecamatan/kelurahan Kota Tangerang.",
      "Periksa kotak masuk email untuk menerima kode OTP 6 digit yang berlaku 15 menit.",
      "Masukkan kode OTP pada halaman Verifikasi OTP agar akun aktif untuk login.",
    ],
  },
  {
    id: "art-2",
    category: "Profil Masjid 5 Tahap",
    title: "Mengisi Formulir Profil Masjid 5 Bagian Secara Bertahap",
    summary: "Langkah menyimpan draf profil, dokumen foto, dan pengajuan verifikasi.",
    steps: [
      "Buka menu Profil Masjid dan isi Bagian 1 (Identitas & SIMAS) hingga Bagian 5 (Media Sosial).",
      "Klik Simpan Draf di setiap tab agar perubahan tersimpan pada riwayat versi.",
      "Pada Bagian 4, unggah Foto Utama Masjid dan Logo Masjid (JPG/PNG/WebP maks. 5 MB).",
    ],
  },
  {
    id: "art-3",
    category: "Data Pengurus & Amanah NU",
    title: "Mencatat Pengurus Takmir dan Khidmah di Organisasi NU",
    summary: "Menambahkan susunan takmir serta relasi amanah NU, Banom, atau Lembaga.",
    steps: [
      "Tambahkan pengurus pada tab Daftar Takmir beserta jabatan, bidang, dan kompetensi.",
      "Buka tab Takmir Berkhidmah di NU dan pilih nama takmir dari daftar yang tersedia.",
      "Pilih jenis organisasi (NU, Banom, atau Lembaga) beserta tingkat kepengurusannya.",
    ],
  },
  {
    id: "art-4",
    category: "Fasilitas & QR/Plang",
    title: "Inisialisasi 56 Fasilitas Bawaan & Pengajuan QR Code LTMNU",
    summary: "Memuat daftar sarana standar dan mengajukan QR Code / Plang resmi.",
    steps: [
      "Buka menu Data Fasilitas dan klik Inisialisasi 56 Fasilitas Bawaan untuk masjid baru.",
      "Perbarui jumlah masing-masing fasilitas sesuai kondisi nyata masjid.",
      "Pindah ke tab Pengajuan QR LTMNU & Plang untuk mengajukan identitas resmi masjid.",
    ],
  },
  {
    id: "art-5",
    category: "Asesmen Kegiatan 7 Bidang",
    title: "Mengisi Kuesioner 28 Indikator Kegiatan Masjid",
    summary: "Tata cara pengisian asesmen Bidang A–G secara bertahap.",
    steps: [
      "Buka menu Data Kegiatan dan pilih tab Bidang A hingga Bidang G.",
      "Pilih jawaban Ya atau Tidak untuk setiap indikator serta tambahkan catatan jika perlu.",
      "Klik Simpan Bidang atau Simpan & Berikutnya untuk memperbarui progres.",
    ],
  },
  {
    id: "art-6",
    category: "Verifikasi & Publikasi",
    title: "Alur Pemeriksaan Admin LTMNU dan Persetujuan Super Admin",
    summary: "Tahapan sejak pengajuan verifikasi hingga masjid tampil di Portal Publik.",
    steps: [
      "Klik Ajukan Verifikasi Masjid di Dashboard Pengurus setelah data dasar lengkap.",
      "Admin LTMNU memeriksa kelengkapan data dan memberikan rekomendasi.",
      "Super Admin menetapkan status Terverifikasi dan menyetujui penayangan di Portal Publik.",
    ],
  },
];

export const HELP_FAQS: readonly HelpFaqItem[] = [
  {
    id: "faq-1",
    question: "Mengapa akun saya terkunci saat memasukkan kode OTP?",
    answer:
      "Demi keamanan, sistem mengunci verifikasi OTP selama 15 menit setelah 5 kali percobaan gagal berturut-turut. Tunggu 15 menit sebelum mencoba kembali.",
  },
  {
    id: "faq-2",
    question: "Apakah pengisian Profil Masjid dan Kegiatan harus selesai sekaligus?",
    answer:
      "Tidak. Anda dapat menyimpan draf per bagian dan melanjutkan pengisian di lain waktu tanpa kehilangan data sebelumnya.",
  },
  {
    id: "faq-3",
    question: "Siapa yang dapat melihat dokumen SK Pengurus atau sertifikat AIW?",
    answer:
      "Dokumen legalitas disimpan di penyimpanan privat dan hanya dapat diakses oleh pengurus masjid bersangkutan, Admin LTMNU, dan Super Admin.",
  },
];

export const HELP_DOWNLOADS: readonly HelpDocumentLink[] = [
  {
    title: "Buku Panduan Pengurus Masjid TakmirDigital (2026–2031)",
    description: "Panduan lengkap pengisian profil, takmir, fasilitas, dan asesmen 7 bidang.",
    format: "PDF • Referensi LTMNU",
  },
  {
    title: "Format Surat Keputusan (SK) Takmir Masjid NU",
    description: "Contoh format pengajuan pengesahan kepengurusan takmir ke MWCNU/LTMNU.",
    format: "DOCX • Template Resmi",
  },
];
