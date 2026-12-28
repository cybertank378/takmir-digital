# Audit Technical Debt & Potensi Bug — `takmir-digital`

**Tanggal Audit:** 28 Desember 2026  
**Cakupan Audit:** `src/`, `prisma/`, `biome.json`, `next.config.ts`, API routes (`src/app/api/`), dan suite pengujian (`vitest`).

> **Catatan Path:** Direktori dokumentasi dicatat di `docs/` (memetakan permintaan `/deoc/*` ke konvensi folder dokumentasi standar).

---

## Ringkasan Eksekutif

Berdasarkan pemeriksaan statis (`tsc --noEmit`, `biome check`), pemindaian pola keamanan dan arsitektur, serta eksekusi unit test (`vitest run`), codebase `takmir-digital` memiliki pondasi Hexagonal/DDD yang cukup rapi dan **0 penggunaan `any` eksplisit** pada kode produksi. Namun ditemukan beberapa celah keamanan kritis, ketidakkonsistenan scoping wilayah, duplikasi helper otorisasi, file monolitik berukuran besar, dan kendala konfigurasi linter/test.

| Tingkat Keparahan | Jumlah | Fokus Utama |
| --- | :---: | --- |
| **Critical** | 1 | Header-spoofing fallback (`x-user-id`, `x-user-role`) pada factory API Publikasi |
| **High** | 6 | Scoping `ADMIN_LTMNU` di Branding Requests, sisa teks `PCNU`, duplikasi RBAC `UsersController`, file monolitik (>400–2.100 baris), crash `biome check .` di `waha_sessions/`, 150 error lint/a11y, serta integration test DB yang timeout saat DB offline |
| **Medium** | 5 | Rate limiter in-memory, hardcoded `allowedDevOrigins` & CSP minimal, unsafe cast di `ProfileRepository`, static-only class `PapanisasiQueryBuilder`, migrasi tertunda & pola `Promise.all` di `backup-db.ts` |
| **Low** | 2 | Format respons error HTTP tidak seragam & direktori runtime di root repo |

---

## Daftar Dokumen Audit

1. [01-security-and-bugs.md](./01-security-and-bugs.md) — Temuan keamanan, celah otorisasi, bug bisnis, dan konfigurasi HTTP/CSP.
2. [02-architecture-and-technical-debt.md](./02-architecture-and-technical-debt.md) — Duplikasi kode, file monolitik, *type casting*, dan ketidakkonsistenan arsitektur DDD.
3. [03-frontend-lint-and-a11y.md](./03-frontend-lint-and-a11y.md) — Kegagalan konfigurasi Biome, error aksesibilitas (a11y), optimasi gambar, dan *code hygiene*.
4. [04-database-and-operations.md](./04-database-and-operations.md) — Pengujian integrasi DB, migrasi Prisma tertunda, stabilitas `db:backup`, dan direktori runtime.

---

## Roadmap Perbaikan Prioritas

### Fase 1 — Mendesak (Keamanan & Stabilitas CI)
1. Hapus fallback header `x-user-id` / `x-user-role` pada `src/app/api/publications/_factory.ts`.
2. Terapkan `resolveAdminDistrictScope` / `assertMosqueInAdminScope` pada modul `branding-requests`.
3. Tambahkan `!**/waha_sessions`, `!**/backups`, dan `!**/logs` ke `biome.json` agar `npm run lint` dapat berjalan.

### Fase 2 — Jangka Pendek (Konsistensi & Kualitas Kode)
1. Bersihkan sisa teks `PCNU` pada `ReportExportService.ts`, `TakmirTypes.ts`, dan `ReportsExportCard.tsx`.
2. Hapus duplikasi fungsi RBAC di `UsersController.ts` dan gunakan `src/security/Permissions.ts`.
3. Gate `PrismaUserRepository.spec.ts` dengan env flag (mis. `RUN_DB_INTEGRATION_TESTS=true`).
4. Perbaiki error lint/a11y (`PublicationInspectionModal.tsx`, `ReportsKpiCards.tsx`, `VerificationsKpiCards.tsx`, dsb.).

### Fase 3 — Jangka Menengah (Refactor Technical Debt)
1. Pecah file monolitik (`Icons.tsx`, `ReportExportService.ts`, `MosqueQueryBuilder.ts`, `AutonomousWorkflowNotifier.ts`, `NotificationController.ts`).
2. Hilangkan `as unknown as ProfileRecord` di `ProfileRepository.ts` dan ubah `PapanisasiQueryBuilder` menjadi fungsi modular.
3. Migrasikan rate limiter ke store terdistribusi (Redis/Upstash) jika aplikasi dijalankan multi-instance.
