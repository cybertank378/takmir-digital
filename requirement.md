# Software Requirements Specification (SRS) — TakmirDigital

**Sistem:** TakmirDigital — Sistem Informasi dan Manajemen Takmir Masjid Digital  
**Pengelola:** Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang  
**Ruang Lingkup:** Portal Publik, Portal Pengurus Masjid, Panel Admin LTMNU, Panel Super Admin  

---

## 1. Peran Pengguna & Matriks Hak Akses (RBAC)

| Modul / Fitur | Publik (Anonim) | Pengurus Masjid (`PENGURUS_MASJID`) | Admin LTMNU (`ADMIN_LTMNU`) | Super Admin (`SUPER_ADMIN`) |
| :--- | :---: | :---: | :---: | :---: |
| Portal Publik, Statistik, Peta, Direktori & Ekspor CSV | Read | Read | Read | Read |
| Registrasi Akun, Verifikasi OTP Email, Login, Reset Password | Execute | Execute | Execute | Execute |
| Profil Masjid (5 Tahap) & Unggah Dokumentasi | — | CRUD (Milik Sendiri) | Read & Edit (Semua) | Read & Edit (Semua) |
| Ajukan Verifikasi Masjid | — | Execute (Milik Sendiri) | — | — |
| Data Pengurus (Takmir) & Amanah NU | — | CRUD (Milik Sendiri) | Read | Read |
| Data Fasilitas & Pengajuan QR/Plang | — | CRUD (Milik Sendiri) | Read & Proses Pengajuan | Read & Proses Pengajuan |
| Data Kegiatan (Asesmen 7 Bidang / 28 Indikator) | — | CRUD (Milik Sendiri) | Read | Read |
| Verifikasi Pendaftaran Akun & Pemeriksaan/Rekomendasi Masjid | — | — | Execute | Read / Override |
| Persetujuan Akhir Verifikasi Masjid | — | — | — | Execute |
| Persetujuan Publikasi ke Portal Publik | — | — | — | Execute |
| Manajemen Akun (CRUD & Status Akun) | — | — | — | Execute |
| Audit Log & Riwayat Versi Masjid | — | Read (Milik Sendiri) | Read | Read |

---

## 2. Kebutuhan Fungsional (Functional Requirements)

### FR-01: Autentikasi, Registrasi & Manajemen Akun (`iam`)
1. **FR-01.1 Registrasi Mandiri Pengurus:** Pengguna dapat mendaftar dengan mengisi Nama Pengurus, Email Aktif, No. HP/WA, Username (4–30 karakter alfanumerik/`.`/`_`/`-`), Password (minimal 12 karakter), Jenis Tempat Ibadah (`MASJID`/`MUSHOLLA`), Nama Masjid, Kecamatan & Kelurahan (bertingkat dari 13 kecamatan & 104 kelurahan Kota Tangerang), dan Alamat Lengkap.
2. **FR-01.2 Verifikasi Email OTP:** Sistem menghasilkan kode 6 digit numerik yang dikirim via email dan berlaku selama 15 menit. Setelah verifikasi berhasil, akun aktif untuk masuk ke Portal Pengurus sementara data masjid berstatus menunggu verifikasi Admin LTMNU.
3. **FR-01.3 Login & Sesi:** Mendukung login menggunakan Username atau Email + Password dengan tombol *toggle show/hide password*. Sesi mendukung *invalidation* global melalui `sessionVersion`.
4. **FR-01.4 Lupa & Reset Password:** Pengguna memasukkan email terdaftar → menerima kode OTP 6 digit (berlaku 15 menit) → menetapkan password baru (min. 12 karakter + konfirmasi). Sistem membatasi percobaan gagal (`resetAttempts`) dan mengunci sementara (`resetLockUntil`).
5. **FR-01.5 Manajemen Akun (Super Admin):** Menampilkan 4 kartu statistik (Total Akun, Super Admin, Admin LTMNU, Pengurus Masjid), tabel akun dengan pencarian & filter peran, serta formulir Tambah/Edit Akun (wajib mengisi `idMasjid` jika peran `PENGURUS_MASJID`, serta pengaturan status `AKTIF`/`NONAKTIF`).

### FR-02: Profil Masjid 5 Tahap & Versioning (`mosque`)
1. **FR-02.1 Dashboard Pengurus:** Menampilkan kartu identitas masjid (Nama, ID Masjid LTMNU, SIMAS ID, Lokasi, Alamat, Jenis, Status), indikator progres kelengkapan data dasar (%), ringkasan 4 modul (Profil, Pengurus, Fasilitas, Kegiatan), *stepper* status pendataan 4 langkah, dan daftar aktivitas terakhir.
2. **FR-02.2 Bagian 1 — Identitas & Registrasi:**
   - Identitas: ID Masjid (otomatis/read-only), Nama Masjid*, Nama Populer, Jenis Tempat Ibadah*, Tahun Berdiri*, Status Registrasi SIMAS* (jika `Sudah Terdaftar`, tampilkan kolom Nomor SIMAS), Deskripsi Singkat.
   - Alamat & Lokasi: Kecamatan* (13 kecamatan Kota Tangerang), Kelurahan* (dinamis sesuai kecamatan), Alamat Lengkap*, Kode Pos (5 digit), Tautan Google Maps*, Latitude, Longitude.
   - Kontak: No. Telepon/WA*, Email Masjid.
   - Sejarah: Pendiri/Tokoh Perintis, Sejarah Singkat.
   - Tanah & Aset: Status Tanah*, Luas Tanah (m²), Status Bangunan, Nomor Sertifikat AIW.
3. **FR-02.3 Bagian 2 — Afiliasi & Ke-NU-an:**
   - Identitas Ke-NU-an* (dropdown), Keterlibatan Struktur NU (checkbox multi-select: PBNU, PWNU, PCNU, MWCNU, Ranting NU, Lembaga NU, Banom NU, Lainnya), Amaliah Aswaja* (checkbox multi-select: Qunut Subuh, Zikir berjamaah, Doa bersama, Tahlilan, Yasinan, Istighatsah, Wirid, Lainnya), Tradisi & Kegiatan (10 pilihan checkbox), Pedoman Keagamaan (Mazhab Fikih, Pedoman Akidah, Rujukan Tasawuf).
4. **FR-02.4 Bagian 3 — Tipologi & Karakteristik:** Tipologi Masjid*, Kapasitas Jamaah*, Karakteristik Lingkungan* (10 pilihan checkbox), Fungsi Utama Masjid (8 pilihan checkbox).
5. **FR-02.5 Bagian 4 — Dokumentasi:** Unggah Foto Utama Masjid* (JPG/PNG/WebP), Logo Masjid* (JPG/PNG/WebP/SVG), serta foto fasilitas opsional (Ruang utama, Tempat wudu, Ruang perempuan, dan multiple foto fasilitas lain).
6. **FR-02.6 Bagian 5 — Media Sosial:** Website (validasi URL), nama akun YouTube, Facebook, Instagram, X, Threads, dan TikTok (opsional).
7. **FR-02.7 Simpan Draf & Riwayat Versi:** Setiap bagian dapat disimpan sebagai draf. Setiap perubahan signifikan (terutama pasca-verifikasi atau edit oleh admin) dicatat pada `MosqueVersionHistory` (`oldData`, `newData`, `version`, `changedBy`, `reason`) sehingga dapat dibandingkan kolom demi kolom.

### FR-03: Data Pengurus (Takmir) & Amanah NU (`takmir`)
1. **FR-03.1 Tab 1 — Daftar Takmir:**
   - Data Pribadi: Nama Lengkap*, Jenis Kelamin, Tempat Lahir, Tanggal Lahir, Pendidikan Terakhir, Pendidikan Pesantren (`Pernah`/`Tidak pernah`; jika `Pernah`, tampilkan input Nama Pesantren), No. Kontak/WA*, Alamat.
   - Jabatan & Organisasi: Jabatan Utama*, Bidang/Seksi (multi-select: Idarah, Imarah, Riayah, Dakwah, Pendidikan, Sosial, Pemberdayaan, Lainnya), Tugas Tambahan, Masa Khidmat, Status (`Aktif`/`Nonaktif`), Kompetensi/Keahlian (10 pilihan multi-select).
   - Aksi Daftar: Tambah, Edit, Toggle Status Aktif/Nonaktif secara langsung, dan Hapus (*soft delete*).
2. **FR-03.2 Tab 2 — Takmir Berkhidmah di NU:**
   - Memilih nama dari Daftar Takmir yang sudah terdaftar (tanpa input ulang data pribadi).
   - Memilih Jenis Organisasi* (`NU`, `Banom`, `Lembaga`) yang secara dinamis mengisi opsi Nama Organisasi* (misal PBNU–PRNU, GP Ansor–JATMAN, LTMNU–LWPNU) dan Tingkat Kepengurusan* (`Pusat` s.d. `Ranting` untuk NU; `Pusat` s.d. `Kecamatan` untuk Banom/Lembaga), Jabatan*, Masa Khidmat, dan Keterangan.
   - Satu takmir dapat memiliki lebih dari satu amanah organisasi NU.

### FR-04: Data Fasilitas & Pengajuan QR/Plang (`facility`)
1. **FR-04.1 Sub-menu 1 — Inventaris Fasilitas:**
   - Menampilkan identitas masjid dan 2 kartu ringkasan dinamis: Total Jenis Fasilitas dan Fasilitas Tersedia (`qty > 0`).
   - Tersedia *seed* awal 56 fasilitas dalam 8 kategori (Bangunan & Ruang, Fasilitas Ibadah, Wudhu & Sanitasi, Pendidikan & Dakwah, Sosial & Pemberdayaan, Teknologi & Digital, Kebersihan & Lingkungan, Aksesibilitas).
   - Formulir Tambah/Edit (Kategori*, Nama Fasilitas*, Satuan*, Jumlah* minimal 0).
   - Filter berdasarkan Tab Kategori, pencarian nama fasilitas, dan filter Satuan; aksi Edit & Hapus.
2. **FR-04.2 Sub-menu 2 — Pengajuan QR LTMNU & Plang:**
   - Formulir permohonan identitas masjid kepada LTMNU Kota Tangerang dengan 2 opsi pilihan radio: **Opsi 1. QR Code LTMNU Kota Tangerang** atau **Opsi 2. Plang/Papanisasi Masjid/Mushollah NU**, ditambah Catatan Tambahan (opsional).
   - Menyimpan status pengajuan (`DIAJUKAN`, `DIPROSES`, `SELESAI`, `DITOLAK`) untuk ditindaklanjuti oleh Admin LTMNU.

### FR-05: Data Kegiatan — Asesmen 7 Bidang (`activity`)
1. **FR-05.1 Kuesioner Bertahap 7 Bidang (28 Indikator):**
   - Bidang A: Kelembagaan dan Ekonomi Masjid (3 indikator)
   - Bidang B: Dakwah dan Pendidikan (7 indikator)
   - Bidang C: Sosial dan Kemasyarakatan (5 indikator)
   - Bidang D: Kepemudaan dan Kaderisasi (3 indikator)
   - Bidang E: Tradisi, Seni, dan Kebudayaan Islam (3 indikator)
   - Bidang F: Keagamaan dan Keahlian Khusus (3 indikator)
   - Bidang G: Lingkungan dan Kesiapsiagaan (4 indikator)
2. **FR-05.2 Interaksi & Penyimpanan:** Navigasi 7 tab dengan indikator selesai (*done*), *progress bar* persentase jawaban (dari 28 pertanyaan), jawaban biner `Ya`/`Tidak` per indikator, tombol Sebelumnya/Berikutnya/Simpan, dan penyimpanan parsial (draf) per bidang.
3. **FR-05.3 Pusat Bantuan & Panduan:** Halaman bantuan interaktif untuk pengurus dengan pencarian *real-time*, 6 kategori panduan, artikel langkah-langkah, FAQ akordeon, daftar unduhan dokumen, dan info kontak sekretariat LTMNU.

### FR-06: Alur Verifikasi Admin & Persetujuan Publikasi (`mosque`)
1. **FR-06.1 Dashboard Administrator:** Menampilkan 4 kartu metrik (Total Masjid Terdaftar, Menunggu Persetujuan, Masjid Terverifikasi, Belum Mengisi), tabel Rekapitulasi per Kecamatan, donut Statistik Status Pendataan, Info Sistem, dan tabel 5 Pendaftaran Terbaru.
2. **FR-06.2 Verifikasi Pendaftaran (Admin LTMNU):** Workspace 2 kolom (daftar dengan pencarian & filter status di kiri, detail & tombol Setujui/Tolak Pendaftaran di kanan) ditambah 4 kartu statistik verifikasi.
3. **FR-06.3 Pemeriksaan 2 Tahap Masjid:**
   - Pengurus mengajukan verifikasi → status `DIAJUKAN`.
   - Admin LTMNU memulai pemeriksaan (`DALAM_PEMERIKSAAN`), lalu mengirim rekomendasi (`DIREKOMENDASIKAN` atau `PERLU_REVISI`) disertai catatan pemeriksaan wajib.
   - Super Admin meninjau hasil pemeriksaan Admin LTMNU di halaman **Persetujuan Verifikasi** dan memberikan keputusan akhir (`TERVERIFIKASI`, `PERLU_REVISI`, atau `DITOLAK`).
   - Seluruh transisi tercatat dalam `VerificationLog`.
4. **FR-06.4 Persetujuan Publikasi (Super Admin):** Antrean masjid yang telah `TERVERIFIKASI` untuk disetujui (`DISETUJUI`) atau ditolak (`DITOLAK`) penayangannya di Portal Publik beserta catatan keputusan wajib.

### FR-07: Portal Publik & Analitik (`portal`)
1. **FR-07.1 Ringkasan Statistik & Grafik:** Menampilkan Total Masjid (terverifikasi vs draf), Total Mushalla, Total Pengurus (aktif vs nonaktif), Persentase Kelengkapan Data, Grafik Batang Sebaran Masjid & Mushalla per Kecamatan, Donut Status Pendataan, dan Tabel Rekap per Kecamatan.
2. **FR-07.2 Peta Sebaran Interaktif:** Menampilkan titik lokasi masjid/mushalla terverifikasi di Kota Tangerang menggunakan Leaflet berdasarkan koordinat valid (`lat`, `lng`), lengkap dengan popup nama, jenis, dan kecamatan.
3. **FR-07.3 Direktori Publik & Ekspor CSV:** Pencarian dan filter kecamatan untuk masjid berstatus `TERVERIFIKASI` + `IZIN_PUBLIKASI = DISETUJUI`, serta tombol Unduh Laporan CSV (UTF-8 BOM, delimiter `;`).
4. **FR-07.4 Isolasi Privasi:** Portal publik **dilarang** menampilkan NIK, nomor HP pribadi pengurus, email pribadi, kredensial akun, maupun dokumen legalitas internal.

---

## 3. Kebutuhan Non-Fungsional (Non-Functional Requirements)

| Kategori | Spesifikasi Target |
| :--- | :--- |
| **Performa** | TTFB halaman publik < 400 ms; agregasi dashboard < 300 ms dengan indeks PostgreSQL pada kolom status & kecamatan. |
| **Keandalan & Pengujian** | *Test coverage* ≥ 90% pada Domain & Application via Vitest; seluruh mutasi multi-tabel dibungkus transaksi Prisma (`$transaction`). |
| **Keamanan** | Kepatuhan ISO/IEC 27001:2022 & OWASP Top 10 (detail lengkap di `security.md`). |
| **Portabilitas & Hosting** | Berjalan *self-hosted* (Node.js + PM2/Nginx + PostgreSQL + Local Disk/MinIO) tanpa ketergantungan layanan berbayar eksternal. |
| **Responsivitas & Aksesibilitas** | Mendukung penuh *mobile* (≥ 360px) hingga *desktop* lebar; navigasi keyboard & label ARIA pada seluruh kontrol formulir. |
