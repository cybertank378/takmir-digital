# Project Planning — TakmirDigital (LTMNU Kota Tangerang)

**Versi:** 1.0.0  
**Masa Khidmat Target:** 2026–2031  
**Stack Utama:** Next.js (App Router), TypeScript (Strict), Tailwind CSS, Prisma ORM, PostgreSQL, Zod, Vitest, Biome.js  
**Arsitektur:** Hexagonal Architecture (Ports & Adapters) + Domain-Driven Design (DDD) + Test-Driven Development (TDD) + Atomic Design  

---

## 1. Tujuan & Latar Belakang Migrasi

TakmirDigital merupakan Sistem Informasi dan Manajemen Takmir Masjid Digital milik **LTMNU Kota Tangerang**. Sebelumnya, prototipe sistem berjalan di atas Google Apps Script + Google Sheets (`TAKMIRDIGITAL_SPREADSHEET_ID.xlsx` dengan 21 sheet) dan antarmuka HTML tunggal.

Migrasi ke **Next.js + PostgreSQL** bertujuan untuk:
1. Menghilangkan keterbatasan konkurensi, batas baris, dan *latency* Google Sheets.
2. Menerapkan isolasi domain yang kuat melalui **Hexagonal Architecture + DDD** sehingga aturan bisnis verifikasi, pendataan, dan hak akses tidak tercampur dengan framework UI maupun ORM.
3. Menjamin keandalan kode melalui **TDD (Red–Green–Refactor)** dengan standar *coverage* minimal **90%** pada lapisan Domain & Application.
4. Menyediakan *deployment* mandiri (*self-hosted*, rendah *overhead*, penyimpanan file lokal/MinIO) tanpa ketergantungan vendor cloud eksternal.

---

## 2. Pemetaan Bounded Context (DDD)

| No | Bounded Context | Folder Modul | Tanggung Jawab Utama |
| :- | :--- | :--- | :--- |
| 1 | **Shared Kernel & Reference** | `src/core` | `Result<T, E>`, `DomainError`, `AuditLog`, Master Wilayah Kota Tangerang (13 Kecamatan, 104 Kelurahan), dan `ReferenceItem`. |
| 2 | **Identity & Access (`iam`)** | `src/modules/iam` | Registrasi, verifikasi email OTP 6 digit, login/logout berbasis sesi aman, reset password 15 menit dengan *rate-limiting*, RBAC, dan Manajemen Akun Super Admin. |
| 3 | **Mosque Profile & Verification (`mosque`)** | `src/modules/mosque` | Profil Masjid 5 tahap, unggah dokumentasi, *versioning* (`oldData`/`newData`), alur verifikasi 2 tahap (Admin LTMNU → Super Admin), dan persetujuan publikasi. |
| 4 | **Takmir & NU Governance (`takmir`)** | `src/modules/takmir` | CRUD Daftar Takmir (data pribadi, pesantren, jabatan, bidang, kompetensi, status Aktif/Nonaktif) dan relasi 1-to-many Amanah Organisasi NU (Pengurus NU, Banom, Lembaga). |
| 5 | **Facility & Branding (`facility`)** | `src/modules/facility` | Inventaris 8 kategori fasilitas masjid (56 item bawaan), filter/pencarian, ringkasan ketersediaan, serta pengajuan QR Code LTMNU & Plang/Papanisasi. |
| 6 | **Activity Assessment (`activity`)** | `src/modules/activity` | Kuesioner asesmen kegiatan 7 bidang (Bidang A–G, 28 indikator Ya/Tidak) dengan simpan draf per bagian dan kalkulasi progres, serta dukungan opsional jadwal kegiatan rutin. |
| 7 | **Public Portal & Analytics (`portal`)** | `src/modules/portal` | Dashboard publik (statistik Masjid/Mushalla/Pengurus, grafik per kecamatan, donut status), peta sebaran interaktif (Leaflet), direktori masjid terverifikasi, dan ekspor CSV. |

---

## 3. Peta Jalan Pengembangan (Phased Vertical Slices)

Pengerjaan dilakukan secara **Vertical Slice** (Domain → Application/Use Case + Unit Test → Prisma Adapter + Integration Test → Presentation UI Atomic Design → E2E/Smoke Check).

| Fase | Fokus & Deliverable | Issue Terkait | Target Keluaran |
| :--- | :--- | :--- | :--- |
| **Fase 0** | **Foundation, Tooling & Database Schema** | `issues/01-foundation-setup-and-prisma-schema.md` | Setup Next.js, TypeScript strict, Biome.js, Vitest, `prisma/schema.prisma`, migrasi PostgreSQL, *seeder* 13 kecamatan/104 kelurahan + 120 referensi + 56 master fasilitas, Shared Kernel (`Result`, `AppError`). |
| **Fase 1** | **IAM, Autentikasi & Manajemen Akun** | `issues/02-iam-auth-and-account-management.md` | Registrasi pengurus + OTP email 6 digit, Login/Logout + Session Versioning, Lupa/Reset Password (15 menit, lockout), RBAC Middleware, dan halaman Manajemen Akun Super Admin. |
| **Fase 2** | **Modul Profil Masjid (5 Tahap) & Versioning** | `issues/03-mosque-profile-5-step-and-versioning.md` | Dashboard Pengurus, Formulir 5 tab (Identitas, Ke-NU-an, Tipologi, Dokumentasi, Media Sosial), simpan draf per bagian, upload file ke Local/MinIO, dan pencatatan `MosqueVersionHistory`. |
| **Fase 3** | **Modul Data Pengurus & Amanah NU** | `issues/04-takmir-and-nu-amanah-management.md` | CRUD Daftar Takmir, toggle Aktif/Nonaktif, relasi dinamis *Takmir Berkhidmah di NU* (dropdown bertingkat NU/Banom/Lembaga), dan *soft-delete*. |
| **Fase 4** | **Modul Fasilitas, QR/Plang & Kegiatan** | `issues/05-facility-inventory-and-qr-plang-request.md`<br>`issues/06-activity-assessment-7-bidang.md` | Inventaris 8 kategori fasilitas + filter satuan/pencarian, form Pengajuan QR LTMNU & Plang, serta Kuesioner 7 Bidang (28 indikator Ya/Tidak) + Pusat Bantuan & Panduan. |
| **Fase 5** | **Workflow Verifikasi Admin & Publikasi** | `issues/07-admin-verification-publication-workflow.md` | Dashboard Admin LTMNU & Super Admin, Verifikasi Pendaftaran 2 kolom, Pemeriksaan & Rekomendasi Admin LTMNU, Persetujuan Akhir Super Admin, Perbandingan Versi (*diff*), dan Persetujuan Publikasi. |
| **Fase 6** | **Portal Publik, Peta & Hardening** | `issues/08-public-portal-map-and-csv-export.md` | Portal Publik (read-model terisolasi tanpa PII), Grafik Kecamatan, Donut Status, Peta Leaflet, Direktori Masjid, Ekspor CSV, Audit Keamanan ISO 27001, dan *Go-Live Readiness*. |

---

## 4. Disiplin Alur Kerja TDD (Red–Green–Refactor)

Setiap *Use Case* dan *Domain Entity* wajib mengikuti siklus berikut:
1. **RED:** Tulis unit test di Vitest menggunakan pola **Arrange–Act–Assert (AAA)** dengan *In-Memory Repository* terlebih dahulu. Pastikan test gagal karena implementasi belum ada.
2. **GREEN:** Tulis kode seminimal mungkin di lapisan Domain & Application agar test lulus.
3. **REFACTOR:** Rapikan struktur, validasi invariant, hapus duplikasi, pastikan *zero* `any`, *zero* barrel `index.ts`, dan lulus `biome check`.
4. **INTEGRATION:** Tambahkan *integration test* untuk Prisma Repository Adapter terhadap database PostgreSQL khusus pengujian.

---

## 5. Strategi Migrasi Data dari Google Sheets

1. Ekspor data existing dari `TAKMIRDIGITAL_SPREADSHEET_ID.xlsx` (`REFERENSI_WILAYAH`, `REFERENSI`, `MASTER_MASJID`, `MASTER_AKUN`, `LOG_VERIFIKASI`, `RIWAYAT_VERSI_MASJID`).
2. Jalankan skrip *seeder* idempoten (`prisma/seed.ts`) untuk mengisi `District`, `SubDistrict`, `ReferenceItem`, dan *template* 56 fasilitas.
3. Jalankan skrip migrasi khusus untuk data produksi (jika ada akun eksisting, wajib memaksa *reset password* pada login pertama bila format hash lama berbeda dengan Argon2id).
4. Validasi integritas relasi (Foreign Key) dan jumlah baris pasca-migrasi.

---

## 6. Definition of Done (DoD)

Sebuah *issue* dinyatakan selesai apabila memenuhi seluruh kriteria berikut:
- [ ] Seluruh *Acceptance Criteria* terpenuhi dan sesuai dengan spesifikasi di `requirement.md` & `design.md`.
- [ ] Lulus `tsc --noEmit` (TypeScript strict, nol `any`).
- [ ] Lulus `biome check` tanpa *error* atau *warning* yang diabaikan.
- [ ] Unit test (Domain & Application) dan Integration test (Repository) lulus 100% dengan *coverage* ≥ 90%.
- [ ] Memenuhi kontrol keamanan pada `security.md` (validasi Zod server-side, cek RBAC & kepemilikan data, pencatatan `AuditLog`).
- [ ] Memenuhi standar antarmuka pada `antislop.md` (Atomic Design, responsif mobile & desktop, tanpa *layout shift*).
