# Master Issue Backlog — TakmirDigital

Daftar *issue* pengembangan **TakmirDigital** dipecah menjadi **8 file modular** di dalam direktori `issues/` berdasarkan *Bounded Context* dan urutan dependensi *vertical slice*. Setiap *issue* dirancang untuk dikerjakan dengan disiplin **Hexagonal Architecture + DDD + TDD (Vitest)**.

---

## Ringkasan & Urutan Eksekusi

| ID | File Issue | Bounded Context | Prioritas | Dependensi | Status |
| :--- | :--- | :--- | :---: | :--- | :---: |
| **ISSUE-01** | [`issues/01-foundation-setup-and-prisma-schema.md`](issues/01-foundation-setup-and-prisma-schema.md) | `core` | P0 (Blocker) | — | Open |
| **ISSUE-02** | [`issues/02-iam-auth-and-account-management.md`](issues/02-iam-auth-and-account-management.md) | `iam` | P0 (Blocker) | ISSUE-01 | Open |
| **ISSUE-03** | [`issues/03-mosque-profile-5-step-and-versioning.md`](issues/03-mosque-profile-5-step-and-versioning.md) | `mosque` | P1 (High) | ISSUE-01, ISSUE-02 | Open |
| **ISSUE-04** | [`issues/04-takmir-and-nu-amanah-management.md`](issues/04-takmir-and-nu-amanah-management.md) | `takmir` | P1 (High) | ISSUE-01, ISSUE-02, ISSUE-03 | Open |
| **ISSUE-05** | [`issues/05-facility-inventory-and-qr-plang-request.md`](issues/05-facility-inventory-and-qr-plang-request.md) | `facility` | P1 (High) | ISSUE-01, ISSUE-02, ISSUE-03 | Open |
| **ISSUE-06** | [`issues/06-activity-assessment-7-bidang.md`](issues/06-activity-assessment-7-bidang.md) | `activity` | P1 (High) | ISSUE-01, ISSUE-02, ISSUE-03 | Open |
| **ISSUE-07** | [`issues/07-admin-verification-publication-workflow.md`](issues/07-admin-verification-publication-workflow.md) | `mosque` + `iam` | P1 (High) | ISSUE-02, ISSUE-03 | Open |
| **ISSUE-08** | [`issues/08-public-portal-map-and-csv-export.md`](issues/08-public-portal-map-and-csv-export.md) | `portal` | P2 (Medium) | ISSUE-03, ISSUE-04, ISSUE-07 | Open |

---

## Grafik Dependensi

```text
ISSUE-01 (Foundation & Prisma Schema)
   └──▶ ISSUE-02 (IAM, Auth & Account Management)
           └──▶ ISSUE-03 (Mosque Profile 5-Step & Versioning)
                   ├──▶ ISSUE-04 (Takmir & NU Amanah)
                   ├──▶ ISSUE-05 (Facility & QR/Plang Request)
                   ├──▶ ISSUE-06 (Activity 7 Bidang & Help Center)
                   └──▶ ISSUE-07 (Admin Verification & Publication)
                           └──▶ ISSUE-08 (Public Portal, Map & CSV)
```

---

## Aturan Pengerjaan Setiap Issue

1. Baca `design.md`, `security.md`, dan `antislop.md` sebelum menulis kode.
2. Mulai setiap *Use Case* dari file `*.spec.ts` (TDD: Red → Green → Refactor, pola AAA).
3. Jalankan verifikasi sebelum menutup *issue*:
   - `npm run typecheck` (`tsc --noEmit`)
   - `npm run lint` (`biome check`)
   - `npm run test:coverage` (minimum 90% pada Domain & Application)
