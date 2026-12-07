# ISSUE-01: Foundation Setup, Shared Kernel, Prisma Schema & Master Seeder

**Bounded Context:** `core`  
**Prioritas:** P0 (Blocker)  
**Dependensi:** —  

---

## Deskripsi

Menyiapkan fondasi proyek Next.js (App Router) dengan TypeScript strict, Biome.js, Vitest, Shared Kernel (Hexagonal/DDD), skema lengkap PostgreSQL pada `prisma/schema.prisma`, serta skrip *seeder* data referensi resmi Kota Tangerang dan master fasilitas.

---

## Tugas Teknis (Tasks)

1. **Inisialisasi Proyek & Tooling:**
   - Konfigurasi `tsconfig.json` (`strict: true`, `noUncheckedIndexedAccess: true`, path alias `@/*`).
   - Konfigurasi `biome.json` (aturan melarang `noExplicitAny` dan menegakkan konsistensi format).
   - Konfigurasi `vitest.config.ts` dengan *coverage threshold* 90% untuk `src/modules/**/domain/**` dan `src/modules/**/application/**`.
   - Konfigurasi Tailwind CSS v4 dengan token warna resmi TakmirDigital dari `antislop.md`.
2. **Shared Kernel (`src/core`):**
   - Implementasi `Result<T, E>` (`ok`, `err`), `DomainError` (`ValidationError`, `NotFoundError`, `ForbiddenError`, `ConflictError`, `UnauthorizedError`).
   - Definisikan `AuditLoggerPort` dan implementasi `PrismaAuditLogger` (dengan *salted SHA-256* `ipHash`).
   - Siapkan komponen atomik dasar (`Button`, `TextInput`, `SelectField`, `TextArea`, `Badge`, `Card`, `ProgressBar`, `ModalDialog`) di `src/shared-ui/components/` serta `src/core/base/*`, `src/core/errors/*`, `src/security/*`, dan `prisma/seed/*`.
3. **Skema Prisma & PostgreSQL (`prisma/schema.prisma`):**
   - Definisikan seluruh Enum dan 15+ tabel ternormalisasi sesuai `design.md`: `District`, `SubDistrict`, `ReferenceItem`, `User`, `AuthToken`, `Mosque`, `MosqueKeNuanItem`, `MosqueCharacteristic`, `MosqueDocument`, `MosqueSocialMedia`, `MosqueVersionHistory`, `VerificationLog`, `Takmir`, `TakmirPosition`, `TakmirNuAmanah`, `MosqueFacility`, `BrandingRequest`, `MosqueActivityAssessment`, dan `AuditLog`.
   - Jalankan migrasi awal (`prisma migrate dev`).
4. **Master Seeder Idempoten (`prisma/seed.ts`):**
   - Seed 13 Kecamatan & 104 Kelurahan Kota Tangerang dari `REFERENSI_WILAYAH`.
   - Seed 120 baris pilihan dinamis dari `REFERENSI`.
   - Seed katalog 56 fasilitas bawaan (8 kategori) dan 28 indikator kegiatan (Bidang A–G) sebagai konstanta domain / referensi.
   - Seed 1 akun `SUPER_ADMIN` awal (kredensial dibaca dari `.env`, tidak di-hardcode).

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `Result` (`ok`, `err`, type narrowing).
- [ ] Unit test `PrismaAuditLogger` memverifikasi `ipHash` bukan plaintext IP.
- [ ] Integration test *seeder*: menjalankan `seed()` dua kali berturut-turut bersifat idempoten (jumlah kecamatan = 13, kelurahan = 104, tidak ada duplikasi).

---

## Acceptance Criteria

- [ ] `prisma migrate dev` dan `prisma db seed` berjalan sukses tanpa error di PostgreSQL lokal.
- [ ] `tsc --noEmit`, `biome check`, dan `vitest run` lulus 100%.
- [ ] Tidak ada file `index.ts` barrel export di seluruh `src/`.
