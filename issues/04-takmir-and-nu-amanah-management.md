# ISSUE-04: Modul Data Pengurus (Takmir) & Amanah Organisasi NU

**Bounded Context:** `takmir`  
**Prioritas:** P1 (High)  
**Dependensi:** ISSUE-01, ISSUE-02, ISSUE-03  

---

## Deskripsi

Mengimplementasikan modul **Data Pengurus** dengan 2 tab utama: **Daftar Takmir** (CRUD pengurus masjid, bidang, kompetensi, dan toggle status Aktif/Nonaktif) serta **Takmir Berkhidmah di NU** (pencatatan relasi 1-to-many amanah organisasi NU, Banom, dan Lembaga tanpa input ulang data pribadi).

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/takmir/domain`):**
   - Entity `Takmir` (data pribadi, aturan kondisional: jika `pesantren === 'Pernah'`, `namaPesantren` boleh/wajib diisi; jika `'Tidak pernah'`, `namaPesantren` dikosongkan).
   - Entity `TakmirPosition` (jabatan utama, multi-select `bidang`, `kompetensi`, masa khidmat, status `AKTIF`/`NONAKTIF`).
   - Entity `TakmirNuAmanah` (validasi konsistensi `orgType` → `orgName` & `level`: tingkat `Ranting` hanya valid untuk `NU`, tidak untuk `BANOM`/`LEMBAGA`).
   - Port `TakmirRepositoryPort`.
2. **Application Layer (`src/modules/takmir/application`):**
   - `ListTakmirsUseCase` (hanya yang `deletedAt === null` untuk `mosqueId` terkait).
   - `UpsertTakmirUseCase` (tambah atau edit takmir + posisi jabatan secara transaksional).
   - `ToggleTakmirStatusUseCase` (ubah `AKTIF` ↔ `NONAKTIF`).
   - `SoftDeleteTakmirUseCase` (set `deletedAt` + catat `AuditLog`).
   - `AddTakmirNuAmanahUseCase`, `ListTakmirNuAmanahUseCase`, `DeleteTakmirNuAmanahUseCase`.
3. **Infrastructure Layer:**
   - `PrismaTakmirRepository` dengan scoping wajib `mosqueId`.
4. **Presentation & App Router:**
   - Halaman `/pengurus/takmir` dengan 2 tab (`Daftar Takmir` & `Takmir Berkhidmah di NU`) + progress bar + tombol shortcut `+ Tambah Data Takmir`.
   - Dropdown Nama Takmir pada tab NU terisi otomatis dari daftar takmir masjid yang aktif.
   - Modal konfirmasi kustom saat menghapus data takmir/amanah (tanpa `window.confirm`).

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `UpsertTakmirUseCase`: menolak jika `nama`, `kontak`, atau `jabatan` kosong; mengosongkan `namaPesantren` jika `pesantren` diubah ke `Tidak pernah`.
- [ ] Unit test `ToggleTakmirStatusUseCase`: membalik status `AKTIF` ↔ `NONAKTIF` dan menolak akses lintas masjid (IDOR).
- [ ] Unit test `AddTakmirNuAmanahUseCase`: menolak `takmirId` yang bukan milik masjid tersebut; menolak tingkat `Ranting` untuk `BANOM`/`LEMBAGA`.
- [ ] Unit test `SoftDeleteTakmirUseCase`: memastikan data tidak muncul di `ListTakmirsUseCase` namun tetap tersimpan di database untuk integritas audit.

---

## Acceptance Criteria

- [ ] Pengurus dapat menambah, mengedit, menonaktifkan/mengaktifkan, dan menghapus takmir masjid.
- [ ] Satu takmir dapat memiliki beberapa amanah organisasi NU/Banom/Lembaga secara terpisah.
- [ ] Seluruh tampilan responsif pada perangkat mobile dan mengikuti `antislop.md`.
