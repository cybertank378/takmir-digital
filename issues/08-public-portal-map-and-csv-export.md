# ISSUE-08: Portal Publik, Peta Sebaran Leaflet, Direktori & Ekspor CSV

**Bounded Context:** `portal`  
**Prioritas:** P2 (Medium)  
**Dependensi:** ISSUE-03, ISSUE-04, ISSUE-07  

---

## Deskripsi

Membangun **Portal Publik TakmirDigital** sebagai halaman utama (`/`) yang menyajikan rekapitulasi statistik masjid & mushalla Kota Tangerang, grafik sebaran per kecamatan, donut status pendataan, peta interaktif Leaflet, direktori masjid terverifikasi, serta fitur unduh laporan CSV dengan isolasi privasi (nol kebocoran PII).

---

## Tugas Teknis (Tasks)

1. **Application & Query Layer (`src/modules/portal`):**
   - `GetPublicDashboardUseCase`: agregasi jumlah Masjid & Mushalla (terverifikasi vs draf), total pengurus (aktif vs nonaktif), rata-rata kelengkapan profil, rekap 13 kecamatan, distribusi status pendataan, dan titik koordinat valid (`lat`, `lng`) masjid publik.
   - `GetPublicDirectoryUseCase`: pencarian dan filter kecamatan khusus masjid dengan `verificationStatus = 'TERVERIFIKASI'` dan `publicationStatus = 'DISETUJUI'`, menggunakan proyeksi DTO publik (strict allow-list kolom).
   - `ExportPublicDirectoryCsvUseCase`: menghasilkan CSV (UTF-8 BOM, delimiter `;`) dengan sanitasi anti-CSV Formula Injection.
2. **Infrastructure Layer:**
   - `PrismaPublicPortalQueryAdapter` (read-only query menggunakan `select` eksplisit + `groupBy` / `aggregate` terindeks).
   - Route Handler `GET /api/public/export` dengan header `Content-Type: text/csv; charset=utf-8` dan `Content-Disposition: attachment; filename="direktori-masjid-takmirdigital.csv"`.
3. **Presentation & App Router:**
   - Halaman `/` (`PublicPortalLayout`): Header LTMNU + navigasi anchor (`Beranda`, `Rekap Data`, `Direktori Masjid`, `Peta Sebaran`, `Tentang`, tombol `Login`).
   - 4 kartu statistik utama, Grafik Batang Kecamatan, Donut Status Pendataan, Tabel Rekap Kecamatan.
   - Peta interaktif Leaflet (`PublicLeafletMap`, dynamic import `ssr: false`) dengan marker berbeda untuk Masjid vs Mushalla dan popup info ringkas.
   - Direktori Masjid dengan pencarian, filter kecamatan, dan tombol Unduh Laporan CSV.

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `GetPublicDirectoryUseCase`: memastikan masjid `DRAFT`/`DITOLAK` atau `publicationStatus !== 'DISETUJUI'` tidak pernah muncul.
- [ ] Unit test *Privacy Leak Check*: memastikan DTO publik tidak mengandung properti sensitif (`noHp`, `email`, `nik`, `passwordHash`, `catatanAdmin`).
- [ ] Unit test `ExportPublicDirectoryCsvUseCase`: memastikan sel yang diawali `=`, `+`, `-`, `@` di-escape dengan benar.
- [ ] Unit test validasi titik peta: koordinat kosong, `NaN`, `(0, 0)`, atau di luar batas geografis disaring sebelum dikirim ke Leaflet.

---

## Acceptance Criteria

- [ ] Portal Publik tampil cepat, akurat sesuai data PostgreSQL, dan responsif di mobile maupun desktop.
- [ ] Peta Leaflet menampilkan marker masjid/mushalla terverifikasi secara akurat dengan *auto-fit bounds*.
- [ ] File CSV hasil unduhan terbuka rapi di Microsoft Excel dengan karakter UTF-8 yang benar dan bebas formula injection.
