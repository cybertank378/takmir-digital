# ISSUE-05: Modul Data Fasilitas Masjid & Pengajuan QR LTMNU / Plang

**Bounded Context:** `facility`  
**Prioritas:** P1 (High)  
**Dependensi:** ISSUE-01, ISSUE-02, ISSUE-03  

---

## Deskripsi

Mengimplementasikan modul **Data Fasilitas Masjid** dengan 2 sub-navigasi: (1) Inventaris sarana prasarana 8 kategori (56 item bawaan, filter kategori/satuan, pencarian, ringkasan ketersediaan, CRUD) dan (2) Formulir **Pengajuan QR Code LTMNU & Plang/Papanisasi**.

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/facility/domain`):**
   - Konstanta domain 8 kategori & 56 fasilitas bawaan (sesuai `Formulir_Data_Fasilitas_TakmirDigital (FINAL).html`).
   - Entity `MosqueFacility` (invariant: `qty` integer ≥ 0, `category`, `name`, `unit` wajib diisi).
   - Entity `BrandingRequest` (`QR_CODE_LTMNU` | `PLANG_PAPANISASI`, status workflow `DIAJUKAN` → `DIPROSES` → `SELESAI`/`DITOLAK`).
   - Port `FacilityRepositoryPort`, `BrandingRequestRepositoryPort`.
2. **Application Layer (`src/modules/facility/application`):**
   - `InitializeDefaultFacilitiesUseCase`: mengisi 56 item bawaan untuk masjid baru (idempoten, hanya jika belum memiliki data fasilitas).
   - `ListFacilitiesUseCase`: mendukung filter `category`, `unit`, `search`, dan menghitung ringkasan (`totalTypes`, `availableCount` di mana `qty > 0`).
   - `UpsertFacilityUseCase` & `SoftDeleteFacilityUseCase`.
   - `SubmitBrandingRequestUseCase` & `ListBrandingRequestsUseCase` (mencegah duplikasi pengajuan aktif bertipe sama jika masih berstatus `DIAJUKAN`/`DIPROSES`).
   - `ProcessBrandingRequestUseCase` (untuk Admin LTMNU memperbarui status & catatan admin).
3. **Infrastructure Layer:**
   - `PrismaFacilityRepository` & `PrismaBrandingRequestRepository`.
4. **Presentation & App Router:**
   - Halaman `/pengurus/fasilitas` dengan 2 sub-navigasi (`1. Data Fasilitas`, `2. Pengajuan QR LTMNU & Plang`).
   - Kartu ringkasan dinamis, tab kategori scrollable, toolbar pencarian + filter satuan, form tambah/edit, dan daftar riwayat pengajuan QR/Plang.

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `UpsertFacilityUseCase`: menolak `qty < 0` atau bilangan pecahan; menolak akses lintas masjid.
- [ ] Unit test `ListFacilitiesUseCase`: kalkulasi `availableCount` hanya menghitung fasilitas dengan `qty > 0` dan `deletedAt === null`.
- [ ] Unit test `SubmitBrandingRequestUseCase`: menolak pengajuan ganda untuk tipe yang sama saat pengajuan sebelumnya masih `DIAJUKAN`.
- [ ] Unit test `ProcessBrandingRequestUseCase`: hanya `ADMIN_LTMNU` atau `SUPER_ADMIN` yang dapat memproses pengajuan.

---

## Acceptance Criteria

- [ ] Masjid baru otomatis memperoleh daftar awal 56 fasilitas (atau dapat diinisialisasi satu klik) dan dapat menambah/edit/hapus item.
- [ ] Filter kategori, filter satuan, dan pencarian bekerja cepat dan akurat.
- [ ] Pengajuan QR Code LTMNU dan Plang tersimpan di PostgreSQL beserta status terkininya.
