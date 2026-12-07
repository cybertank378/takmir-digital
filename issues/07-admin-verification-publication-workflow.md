# ISSUE-07: Dashboard Admin, Alur Verifikasi 2 Tahap & Persetujuan Publikasi

**Bounded Context:** `mosque` + `iam`  
**Prioritas:** P1 (High)  
**Dependensi:** ISSUE-02, ISSUE-03  

---

## Deskripsi

Membangun **Dashboard Administrator** (`ADMIN_LTMNU` & `SUPER_ADMIN`), workspace 2 kolom **Verifikasi Pendaftaran**, alur pemeriksaan & rekomendasi masjid oleh Admin LTMNU, **Persetujuan Akhir Verifikasi** oleh Super Admin, perbandingan riwayat versi (*diff viewer*), dan **Persetujuan Publikasi**.

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/mosque/domain`):**
   - `VerificationStateMachine`: menegakkan transisi status yang sah:
     - `DIAJUKAN` / `PERLU_REVISI` → `DALAM_PEMERIKSAAN` (Admin LTMNU)
     - `DALAM_PEMERIKSAAN` → `DIREKOMENDASIKAN` | `PERLU_REVISI` (Admin LTMNU, catatan wajib)
     - `DIREKOMENDASIKAN` → `TERVERIFIKASI` | `PERLU_REVISI` | `DITOLAK` (Super Admin; alasan wajib jika revisi/tolak)
   - `PublicationPolicy`: hanya masjid berstatus `TERVERIFIKASI` yang dapat diputuskan publikasinya (`DISETUJUI` | `DITOLAK`, catatan keputusan wajib).
2. **Application Layer:**
   - `GetAdminDashboardStatsUseCase`: agregasi real-time dari PostgreSQL (Total Masjid, Menunggu Persetujuan, Terverifikasi, Belum Mengisi, Rekap per Kecamatan, 5 Pendaftaran Terbaru).
   - `ApproveRegistrationAccountUseCase` & `RejectRegistrationAccountUseCase` (Admin LTMNU).
   - `StartMosqueReviewUseCase` & `SubmitAdminRecommendationUseCase` (Admin LTMNU).
   - `SuperAdminDecideVerificationUseCase` (Super Admin).
   - `SuperAdminDecidePublicationUseCase` (Super Admin).
   - `ListMosquesAdminUseCase` (filter keyword, kecamatan, status) & `GetMosqueVersionDiffUseCase`.
3. **Presentation & App Router:**
   - Layout `AdminShellLayout` dengan sidebar berbasis peran (`SUPER_ADMIN` vs `ADMIN_LTMNU`).
   - Halaman `/admin` (Dashboard), `/admin/verifikasi` (Workspace 2 kolom), `/admin/masjid` (Daftar, Detail, Edit, & Diff Viewer Riwayat Versi), `/admin/persetujuan` (Workspace Persetujuan Super Admin), dan `/admin/publikasi`.

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `VerificationStateMachine`: menguji seluruh transisi valid dan menolak transisi ilegal (misal langsung `DRAFT` → `TERVERIFIKASI`).
- [ ] Unit test *Segregation of Duties*: `ADMIN_LTMNU` ditolak saat memanggil `SuperAdminDecideVerificationUseCase` atau `SuperAdminDecidePublicationUseCase`.
- [ ] Unit test validasi catatan: menolak `PERLU_REVISI`, `DITOLAK`, atau keputusan publikasi tanpa catatan/alasan.
- [ ] Integration test transaksi: setiap keputusan memperbarui status `mosques`, menambah baris `verification_logs`, dan menulis `audit_logs` secara atomik.

---

## Acceptance Criteria

- [ ] Alur 2 tahap (Pengurus Ajukan → Admin LTMNU Periksa & Rekomendasi → Super Admin Setujui → Super Admin Setujui Publikasi) berjalan penuh dan tercatat di riwayat.
- [ ] Admin dapat melihat perbandingan data lama vs data baru per versi masjid.
- [ ] Seluruh metrik dashboard dihitung langsung dari PostgreSQL tanpa sheet agregasi manual.
