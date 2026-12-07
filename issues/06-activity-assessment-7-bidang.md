# ISSUE-06: Modul Data Kegiatan (Asesmen 7 Bidang / 28 Indikator) & Pusat Bantuan

**Bounded Context:** `activity`  
**Prioritas:** P1 (High)  
**Dependensi:** ISSUE-01, ISSUE-02, ISSUE-03  

---

## Deskripsi

Mengimplementasikan kuesioner **Data Kegiatan Masjid** berbasis 7 Bidang (Bidang A–G, total 28 indikator Ya/Tidak) dengan penyimpanan progres/draf per bidang, serta halaman **Bantuan & Panduan** interaktif bagi pengurus masjid.

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/activity/domain`):**
   - Katalog terstruktur 7 Bidang & 28 kode pertanyaan (`A1`–`A3`, `B1`–`B7`, `C1`–`C5`, `D1`–`D3`, `E1`–`E3`, `F1`–`F3`, `G1`–`G4`) sesuai `dummy_data_kegiatan_takmirdigital_seragam(FINAL).html`.
   - Domain service `ActivityProgressCalculator`: menghitung total dijawab, jumlah `Ya`, jumlah `Tidak`, persentase global, dan status selesai per bidang (`sectionDone === sectionTotal`).
   - Port `ActivityAssessmentRepositoryPort`.
2. **Application Layer (`src/modules/activity/application`):**
   - `GetMosqueActivityAssessmentUseCase`: mengembalikan seluruh jawaban tersimpan + ringkasan progres per bidang.
   - `SaveActivitySectionUseCase`: melakukan *upsert* atomik jawaban untuk 1 bidang (atau seluruh bidang) milik `actor.mosqueId` + catat `AuditLog`.
3. **Infrastructure Layer:**
   - `PrismaActivityAssessmentRepository` (menggunakan `upsert` berdasarkan *unique constraint* `(mosqueId, questionCode)`).
4. **Presentation & App Router:**
   - Halaman `/pengurus/kegiatan`: 7 tab bidang dengan indikator selesai (*done*), *progress bar* global, kartu pertanyaan 2 kolom (desktop) / 1 kolom (mobile) dengan pilihan radio `Ya` / `Tidak`, catatan pengisian, dan tombol navigasi `← Sebelumnya` / `Simpan & Berikutnya →`.
   - Halaman `/pengurus/bantuan`: Pusat Bantuan & Panduan dengan pencarian *real-time*, 6 kategori panduan, halaman detail artikel, FAQ akordeon, dan daftar dokumen/unduhan.

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `ActivityProgressCalculator`: memverifikasi total pertanyaan = 28, kalkulasi persentase pembulatan tepat, dan deteksi bidang selesai.
- [ ] Unit test `SaveActivitySectionUseCase`: menolak `questionCode` yang tidak ada di katalog; menolak akses lintas masjid.
- [ ] Integration test `PrismaActivityAssessmentRepository`: memverifikasi *upsert* tidak membuat baris duplikat saat jawaban diubah dari `Ya` ke `Tidak`.

---

## Acceptance Criteria

- [ ] Pengurus dapat mengisi sebagian bidang, keluar dari halaman, dan melanjutkan kembali dengan progres tetap tersimpan di PostgreSQL.
- [ ] Indikator progres global dan status selesai per tab terbarui secara *real-time*.
- [ ] Pusat Bantuan & Panduan dapat dicari dan dinavigasi dengan lancar di desktop maupun mobile.
