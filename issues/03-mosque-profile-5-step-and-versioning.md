# ISSUE-03: Profil Masjid 5 Tahap, Upload Dokumentasi & Riwayat Versi

**Bounded Context:** `mosque`  
**Prioritas:** P1 (High)  
**Dependensi:** ISSUE-01, ISSUE-02  

---

## Deskripsi

Membangun Dashboard Pengurus Masjid dan formulir **Profil Masjid 5 Tahap** (Identitas & Registrasi, Afiliasi & Ke-NU-an, Tipologi & Karakteristik, Dokumentasi, Media Sosial) lengkap dengan penyimpanan draf per tahap, penyimpanan file privat (Local Disk/MinIO), kalkulasi kelengkapan data, dan *versioning* (`MosqueVersionHistory`).

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/mosque/domain`):**
   - Entity `Mosque` dengan kalkulasi persentase kelengkapan data dasar & penuh, validasi koordinat (`CoordinatesVO`: `-90..90`, `-180..180`, non-zero), dan aturan *state transition* pengajuan verifikasi.
   - Port `MosqueRepositoryPort` dan `FileStoragePort` (abstraksi Local Disk / MinIO).
2. **Application Layer (`src/modules/mosque/application`):**
   - `GetPengurusDashboardUseCase`: identitas masjid, persentase kelengkapan, ringkasan 4 modul, status 4-step pendataan, dan aktivitas terakhir.
   - `GetMosqueProfileUseCase`: memuat seluruh 5 bagian profil milik `actor.mosqueId`.
   - `SaveMosqueProfileStepUseCase`: validasi Zod per tahap (Step 1–5), simpan atomik ke `mosques` + tabel relasi (`mosque_ke_nuan_items`, `mosque_characteristics`, `mosque_social_media`), dan buat snapshot `MosqueVersionHistory` (`oldData`, `newData`, `version++`).
   - `UploadMosqueDocumentUseCase`: validasi ukuran (≤ 5 MB), *magic-byte* (JPG/PNG/WebP), simpan dengan nama UUID di luar `public/`, dan catat metadata ke `mosque_documents`.
   - `SubmitMosqueForVerificationUseCase`: validasi syarat minimum kelengkapan sebelum mengubah status ke `DIAJUKAN`.
3. **Infrastructure & API:**
   - `PrismaMosqueRepository` (menggunakan `prisma.$transaction`).
   - `LocalDiskFileStorageAdapter` (menyimpan ke direktori privat yang dikonfigurasi via env `STORAGE_ROOT`).
   - Route Handler `GET /api/files/[documentId]` dengan cek RBAC & `X-Content-Type-Options: nosniff`.
4. **Presentation & App Router:**
   - Layout `PengurusShellLayout` (topbar + sidebar responsif, tanpa iframe `srcdoc` seperti prototipe lama).
   - Halaman `/pengurus` (Dashboard) dan `/pengurus/profil` (`MosqueProfileWizard` 5 tab + progress bar + tombol Sebelumnya/Simpan Draf/Selanjutnya + toggle kondisional Nomor SIMAS & dropdown bertingkat Kecamatan–Kelurahan).

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `CoordinatesVO`: menolak nilai di luar rentang atau `(0, 0)`.
- [ ] Unit test `SaveMosqueProfileStepUseCase`: memastikan pengurus Masjid A tidak dapat mengedit Masjid B (Anti-IDOR → `ForbiddenError`).
- [ ] Unit test `SaveMosqueProfileStepUseCase`: memastikan perubahan data menghasilkan entri `MosqueVersionHistory` dengan `version` bertambah.
- [ ] Unit test `UploadMosqueDocumentUseCase`: menolak file melebihi batas ukuran atau tipe MIME palsu (*magic-byte mismatch*).
- [ ] Unit test `SubmitMosqueForVerificationUseCase`: menolak pengajuan jika status saat ini `TERVERIFIKASI` atau `DALAM_PEMERIKSAAN`.

---

## Acceptance Criteria

- [ ] Pengurus dapat mengisi dan menyimpan draf pada masing-masing dari 5 tab secara independen tanpa kehilangan data tab lain.
- [ ] Unggah foto utama, logo, dan foto fasilitas tersimpan aman di storage privat dan tampil kembali di UI.
- [ ] Pengurus dapat mengajukan verifikasi jika data dasar sudah lengkap.
