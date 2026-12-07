# System & Architecture Design — TakmirDigital

Dokumen ini mendefinisikan arsitektur perangkat lunak, struktur direktori, desain skema basis data PostgreSQL (Prisma), serta kontrak antar-lapisan untuk **TakmirDigital**.

---

## 1. Prinsip Arsitektur (Hexagonal + DDD + Atomic Design)

1. **Strict Inward Dependency:**
   - `Domain` → **nol dependensi eksternal** (tidak boleh mengimpor Prisma, Next.js, React, atau library HTTP).
   - `Application` → hanya bergantung pada `Domain` dan *Port* (interface).
   - `Infrastructure` → mengimplementasikan *Outbound Port* (Prisma Repositories, FileStorage, EmailService, PasswordHasher).
   - `App Router & Presentation` → bertindak sebagai *Inbound Adapter* yang memanggil *Use Case* melalui *Composition Root* / DI Container.
2. **Aturan Kualitas Kode Ketat:**
   - TypeScript `strict: true`, **nol penggunaan `any`** (`unknown` + validasi Zod).
   - **Nol barrel exports (`index.ts`)** untuk mencegah *circular dependency* dan menjaga *tree-shaking* Next.js tetap optimal.
   - **Nol static-only classes** (gunakan *pure functions* atau *dependency-injected instances*).
   - **Atomic Design** dengan komponen wrapper atomik kustom (`src/presentation/atoms/*`) — hindari raw HTML element berulang dengan styling ad-hoc.

---

## 2. Struktur Direktori Proyek (Blueprint Standar)

Struktur berikut menjadi kontrak baku untuk seluruh modul **TakmirDigital** (`auth`, `users`, `districts`, `sub-districts`, `references`, `mosques`, `takmirs`, `facilities`, `facility-masters`, `branding-requests`, `activities`, `dashboard`, `portal`):

```text
.
├── certificates/                          # Sertifikat SSL / kredensial lokal
├── docs/                                  # Dokumentasi arsitektur, keamanan & issue backlog
├── prisma/
│   ├── migrations/
│   │   ├── <timestamp>_<migration_name>/
│   │   │   └── migration.sql
│   │   └── migration_lock.toml
│   ├── seed/
│   │   ├── data/                          # Data statis / CSV / master data (13 kecamatan, 104 kelurahan, 120 referensi, 56 fasilitas, 28 indikator)
│   │   │   ├── <entity>.ts
│   │   │   └── <entity>.csv
│   │   ├── lib/                           # Helper seeder (faker, csv reader, password, logger)
│   │   │   ├── faker.ts
│   │   │   ├── logger.ts
│   │   │   ├── password.ts
│   │   │   ├── prisma.ts
│   │   │   └── readCsv.ts
│   │   ├── logs/                          # Output log validasi seeder
│   │   └── seeders/                       # Runner seeder per entitas
│   │       ├── reset.seed.ts
│   │       └── <entity>.seed.ts
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (protected)/                   # Route yang membutuhkan autentikasi
│   │   │   ├── dashboard/
│   │   │   │   ├── <module>/              # mosques, profile, takmirs, facilities, branding-requests, activities, verifications, approvals, publications, users, help
│   │   │   │   │   ├── [id]/
│   │   │   │   │   │   ├── edit/
│   │   │   │   │   │   │   └── page.tsx
│   │   │   │   │   │   └── page.tsx       # Detail view
│   │   │   │   │   ├── create/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── page.tsx           # List / index view
│   │   │   │   ├── components/            # Komponen khusus halaman dashboard (per role)
│   │   │   │   │   ├── SuperAdminDashboard.tsx
│   │   │   │   │   ├── AdminLtmnuDashboard.tsx
│   │   │   │   │   └── PengurusMasjidDashboard.tsx
│   │   │   │   └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── (public)/                      # Route publik (auth flow)
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── verify-email/page.tsx
│   │   │   ├── forgot-password/page.tsx
│   │   │   ├── reset-password/page.tsx
│   │   │   ├── change-password/page.tsx
│   │   │   └── layout.tsx
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts
│   │   │   │   ├── logout/route.ts
│   │   │   │   ├── refresh-token/route.ts
│   │   │   │   ├── register/route.ts
│   │   │   │   ├── verify-email/route.ts
│   │   │   │   ├── forgot-password/route.ts
│   │   │   │   ├── reset-password/route.ts
│   │   │   │   └── _factory.ts
│   │   │   ├── files/
│   │   │   │   └── [documentId]/route.ts  # Private file streaming + RBAC
│   │   │   ├── public/
│   │   │   │   ├── dashboard/route.ts
│   │   │   │   ├── directory/route.ts
│   │   │   │   ├── export/route.ts        # CSV UTF-8 BOM
│   │   │   │   └── _factory.ts
│   │   │   └── <module>/
│   │   │       ├── [id]/
│   │   │       │   ├── restore/route.ts   # Action endpoints (toggle-status, review, recommend, approve, publication, dll.)
│   │   │       │   └── route.ts           # GET, PATCH/PUT, DELETE by ID
│   │   │       ├── summary/route.ts       # Aggregation / custom query endpoints
│   │   │       ├── _factory.ts            # Dependency injection factory
│   │   │       └── route.ts               # GET (list), POST (create)
│   │   ├── favicon.ico
│   │   ├── layout.tsx
│   │   └── page.tsx                       # Portal Publik TakmirDigital
│   ├── core/                              # Fondasi Clean / Hexagonal Architecture
│   │   ├── base/
│   │   │   ├── BaseApiResponseDTO.ts
│   │   │   ├── BaseController.ts
│   │   │   ├── BaseEntity.ts
│   │   │   ├── BaseRepository.ts
│   │   │   ├── BaseService.ts
│   │   │   ├── BaseUploadUseCase.ts
│   │   │   ├── BaseUseCase.ts
│   │   │   ├── BaseValueObject.ts
│   │   │   ├── PaginationDTO.ts
│   │   │   └── Result.ts
│   │   ├── errors/
│   │   │   ├── ApiError.ts
│   │   │   ├── AppError.ts
│   │   │   ├── DomainError.ts
│   │   │   ├── OptimisticLockError.ts
│   │   │   ├── ValidationError.ts
│   │   │   ├── errorUtils.ts
│   │   │   └── handleZodError.ts
│   │   ├── response/
│   │   │   └── validationHelper.ts
│   │   ├── types/
│   │   │   ├── ApiResponse.ts
│   │   │   ├── AuthorizationRule.ts
│   │   │   ├── DeepPartial.ts
│   │   │   └── PatchDTOHelper.ts
│   │   ├── utils/
│   │   │   ├── validators/
│   │   │   │   └── validateAuthorization.ts
│   │   │   ├── CsvExportAdapter.ts
│   │   │   ├── FileStorageInterface.ts
│   │   │   ├── HttpResultHandler.ts
│   │   │   ├── LocalFileStorageService.ts
│   │   │   ├── QueryParams.ts
│   │   │   ├── RouteParamHelper.ts
│   │   │   └── runWithRequestContext.ts
│   │   └── env.ts
│   ├── libs/                              # Integrasi pihak ketiga & utilitas global
│   │   ├── constants/
│   │   │   └── app.ts
│   │   ├── network/
│   │   │   └── getIpAddress.ts
│   │   ├── providers/
│   │   │   └── AppToastProvider.tsx
│   │   ├── buildPaginationQuery.ts
│   │   ├── DatabaseTransaction.ts
│   │   ├── DateUtils.ts
│   │   ├── enums.ts
│   │   ├── leaflet.ts
│   │   ├── prisma.ts
│   │   ├── PrismaTransaction.ts
│   │   ├── requestContext.ts
│   │   ├── serverLog.ts
│   │   └── utils.ts
│   ├── modules/                           # Feature Modules (Hexagonal / DDD)
│   │   └── <module>/
│   │       ├── application/
│   │       │   ├── services/
│   │       │   │   └── <Module>Service.ts
│   │       │   └── usecases/
│   │       │       ├── Create<Module>UseCase.ts
│   │       │       ├── Delete<Module>UseCase.ts
│   │       │       ├── Get<Module>ByIdUseCase.ts
│   │       │       ├── Paginate<Module>sUseCase.ts
│   │       │       ├── Restore<Module>UseCase.ts
│   │       │       └── Update<Module>UseCase.ts
│   │       ├── domain/
│   │       │   ├── builders/
│   │       │   │   └── <Module>QueryBuilder.ts
│   │       │   ├── dto/
│   │       │   │   ├── <Module>RequestDTO.ts
│   │       │   │   └── <Module>ResponseDTO.ts
│   │       │   ├── entities/
│   │       │   │   └── <Module>Entity.ts
│   │       │   ├── interfaces/
│   │       │   │   └── <Module>Interfaces.ts
│   │       │   ├── mappers/
│   │       │   │   └── <Module>Mapper.ts
│   │       │   ├── policies/
│   │       │   │   └── <Module>AuthorizationPolicy.ts
│   │       │   ├── types/
│   │       │   │   ├── <Module>Filter.ts
│   │       │   │   ├── <Module>Include.ts
│   │       │   │   └── <Module>Metadata.ts
│   │       │   └── value-objects/
│   │       │       └── <Module>Code.ts
│   │       ├── infrastructure/
│   │       │   ├── http/
│   │       │   │   └── <Module>Controller.ts
│   │       │   ├── repo/
│   │       │   │   └── <Module>Repository.ts
│   │       │   └── validators/
│   │       │       └── <module>.validator.ts
│   │       └── presentation/
│   │           └── hooks/
│   │               └── use<Module>Api.ts
│   ├── sections/                          # Feature UI (Atomic Design)
│   │   └── <module>/
│   │       ├── atoms/
│   │       │   ├── <Module>DetailField.tsx
│   │       │   └── <Module>HeroCard.tsx
│   │       ├── molecules/
│   │       │   ├── <Module>DetailCard.tsx
│   │       │   ├── <Module>FormView.tsx
│   │       │   ├── <Module>HeroView.tsx
│   │       │   └── <Module>TableView.tsx
│   │       ├── organisms/
│   │       │   ├── Create<Module>View.tsx
│   │       │   ├── Edit<Module>View.tsx
│   │       │   ├── <Module>DetailView.tsx
│   │       │   └── <Module>View.tsx
│   │       └── pages/
│   │           ├── Create<Module>Section.tsx
│   │           ├── Edit<Module>Section.tsx
│   │           ├── <Module>DetailSection.tsx
│   │           └── <Module>Section.tsx
│   ├── security/                          # RBAC, Policy Engine, & Audit
│   │   ├── sidebar/
│   │   │   └── getSidebarMenu.ts
│   │   ├── auditLogger.ts
│   │   ├── AuthContext.ts
│   │   ├── fieldGuard.ts
│   │   ├── Permissions.ts
│   │   ├── policyEngine.ts
│   │   ├── rbacConfig.ts
│   │   └── scopeGuard.ts
│   ├── shared/                            # Shared client utilities & API client
│   │   ├── constants/
│   │   │   └── routes.ts
│   │   ├── helpers/
│   │   │   └── renderSelectOptions.tsx
│   │   └── lib/
│   │       └── api/
│   │           ├── api.types.ts
│   │           ├── apiAbort.ts
│   │           ├── apiCsrf.ts
│   │           ├── apiQueue.ts
│   │           ├── apiRefresh.ts
│   │           ├── apiRequest.ts
│   │           ├── createApiExecutor.ts
│   │           └── unwrapApiResponse.ts
│   ├── shared-ui/                         # Design System / Reusable UI Primitives
│   │   ├── components/
│   │   │   ├── Form/                      # FormControl, FormGrid, FormLayout, dll.
│   │   │   ├── Grid/                      # AutoFormGrid, dll.
│   │   │   └── <Primitive>.tsx            # Button, Card, Modal, Table, TextField, dll.
│   │   └── layout/
│   │       ├── sidebar/
│   │       │   └── RecursiveSidebarItem.tsx
│   │       ├── AppLayout.tsx
│   │       ├── AppSidebar.tsx
│   │       └── AppTopbar.tsx
│   ├── styles/
│   │   └── globals.css
│   └── proxy.ts
├── .editorconfig
├── .env
├── .gitignore
├── AGENTS.md
├── biome.json
├── CLAUDE.md
├── cleanTree.ps1
├── LICENSE
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── prisma.config.ts
├── README.md
├── tsconfig.json
└── vitest.config.ts
```
---

## 3. Desain Basis Data (Prisma + PostgreSQL)

Pemetaan dari 21 *sheet* `TAKMIRDIGITAL_SPREADSHEET_ID.xlsx` + 4 file HTML menghasilkan **15 tabel ternormalisasi** + **PostgreSQL Enums** + **1 Read-Only View** (menghilangkan sheet `PETUNJUK`, `DASHBOARD_DATA`, dan duplikasi `PUBLIKASI`).

### 3.1 PostgreSQL Enums
- `UserRole`: `SUPER_ADMIN`, `ADMIN_LTMNU`, `PENGURUS_MASJID`
- `AccountStatus`: `MENUNGGU_VERIFIKASI_EMAIL`, `MENUNGGU_PERSETUJUAN`, `AKTIF`, `NONAKTIF`, `DITOLAK`
- `AuthTokenType`: `EMAIL_VERIFICATION`, `PASSWORD_RESET`
- `WorshipPlaceType`: `MASJID`, `MUSHOLLA`
- `DataCompletionStatus`: `BELUM_MENGISI`, `DRAFT`, `LENGKAP`
- `VerificationStatus`: `BELUM_MENGISI`, `DRAFT`, `DIAJUKAN`, `DALAM_PEMERIKSAAN`, `DIREKOMENDASIKAN`, `PERLU_REVISI`, `TERVERIFIKASI`, `DITOLAK`, `NONAKTIF`
- `PublicationStatus`: `BELUM_DIAJUKAN`, `MENUNGGU_PERSETUJUAN`, `DISETUJUI`, `DITOLAK`
- `DocumentCategory`: `FOTO_UTAMA`, `LOGO_MASJID`, `FOTO_RUANG_UTAMA`, `FOTO_WUDU`, `FOTO_RUANG_PEREMPUAN`, `FOTO_FASILITAS_LAIN`, `SK_PENGURUS`, `LEGALITAS`, `LAINNYA`
- `NuOrgType`: `NU`, `BANOM`, `LEMBAGA`
- `BrandingRequestType`: `QR_CODE_LTMNU`, `PLANG_PAPANISASI`
- `BrandingRequestStatus`: `DIAJUKAN`, `DIPROSES`, `SELESAI`, `DITOLAK`

### 3.2 Ringkasan Tabel & Relasi Utama

| Tabel PostgreSQL | Primary Key | Foreign Key & Indeks Penting | Keterangan |
| :--- | :--- | :--- | :--- |
| `districts` | `code` (VARCHAR) | `name` (UNIQUE) | 13 Kecamatan Kota Tangerang. |
| `sub_districts` | `code` (VARCHAR) | `districtCode` → `districts.code` | 104 Kelurahan Kota Tangerang. |
| `reference_items` | `id` (UUID) | `UNIQUE(type, code)`, `INDEX(type, isActive)` | Pilihan dinamis dari sheet `REFERENSI`. |
| `users` | `id` (UUID) | `email` (UNIQUE), `username` (UNIQUE), `mosqueId` → `mosques.id` | Kredensial Argon2id, `role`, `status`, `sessionVersion`. |
| `auth_tokens` | `id` (UUID) | `userId` → `users.id`, `INDEX(userId, type)` | OTP 6 digit ter-hash, `expiresAt`, `attempts`, `lockUntil`. |
| `mosques` | `id` (UUID) | `ltmnuCode` (UNIQUE), `districtCode`, `subDistrictCode`, `INDEX(verificationStatus, publicationStatus)` | Data induk masjid (Identitas, Lokasi, Koordinat, Kontak, Sejarah, Tanah/Aset, Pedoman Keagamaan, Tipologi, `version`). |
| `mosque_ke_nuan_items` | `id` (UUID) | `mosqueId` → `mosques.id`, `UNIQUE(mosqueId, category, name)` | Multi-select Struktur NU, Amaliah Aswaja, Tradisi. |
| `mosque_characteristics` | `id` (UUID) | `mosqueId` → `mosques.id`, `UNIQUE(mosqueId, category, name)` | Multi-select Karakteristik Lingkungan & Fungsi Utama. |
| `mosque_documents` | `id` (UUID) | `mosqueId` → `mosques.id`, `INDEX(mosqueId, category)` | Gabungan `MASJID_DOKUMENTASI` & `DATA_DOKUMEN` (`storageKey`, `mimeType`, `sizeBytes`). |
| `mosque_social_media` | `id` (UUID) | `mosqueId` → `mosques.id`, `UNIQUE(mosqueId, platform)` | Website & 6 akun media sosial resmi. |
| `mosque_version_histories` | `id` (UUID) | `mosqueId` → `mosques.id`, `changedById` → `users.id` | Snapshot `oldData` & `newData` (`JSONB`) untuk perbandingan versi. |
| `verification_logs` | `id` (UUID) | `mosqueId` → `mosques.id`, `adminId`, `superAdminId` | Riwayat pemeriksaan Admin LTMNU & persetujuan Super Admin. |
| `takmirs` | `id` (UUID) | `mosqueId` → `mosques.id`, `INDEX(mosqueId, deletedAt)` | Data pribadi, pendidikan pesantren, kontak (`deletedAt` soft delete). |
| `takmir_positions` | `id` (UUID) | `takmirId` → `takmirs.id`, `mosqueId` → `mosques.id` | Jabatan utama, array `bidang[]`, array `kompetensi[]`, masa khidmat, status Aktif/Nonaktif. |
| `takmir_nu_amanahs` | `id` (UUID) | `takmirId` → `takmirs.id` | Relasi 1:N amanah organisasi NU/Banom/Lembaga. |
| `mosque_facilities` | `id` (UUID) | `mosqueId` → `mosques.id`, `INDEX(mosqueId, category)` | Inventaris sarana prasarana (`qty >= 0`, `unit`, `condition`). |
| `branding_requests` | `id` (UUID) | `mosqueId` → `mosques.id`, `requestedById` → `users.id` | Pengajuan QR Code LTMNU & Plang/Papanisasi. |
| `mosque_activity_assessments` | `id` (UUID) | `UNIQUE(mosqueId, questionCode)` | Jawaban 28 indikator Bidang A–G (`answer: BOOLEAN`). |
| `audit_logs` | `id` (UUID) | `INDEX(mosqueId, createdAt)`, `INDEX(userId, createdAt)` | Jejak audit seluruh aksi penting + `ipHash`. |

---

## 4. State Machine Alur Verifikasi & Publikasi

```text
[BELUM_MENGISI] ──(simpan draf)──▶ [DRAFT]
                                      │
                             (ajukan verifikasi)
                                      ▼
                                 [DIAJUKAN] ◀───────────────────────┐
                                      │                             │
                         (Admin: Mulai Pemeriksaan)                 │
                                      ▼                             │
                             [DALAM_PEMERIKSAAN]                    │
                                 │          │                       │
             (Admin: Perlu Revisi)          (Admin: Rekomendasikan) │
                       │                              │             │
                       ▼                              ▼             │
                [PERLU_REVISI] ───────────────▶ [DIREKOMENDASIKAN]  │
                  (pengurus edit)                     │             │
                       │               ┌──────────────┼─────────────┤
                       └───────────────┘              │             │
                                 (Super Admin: Setujui)   (Super Admin: Revisi / Tolak)
                                                      ▼             ▼
                                               [TERVERIFIKASI]  [DITOLAK]
                                                      │
                                    (Super Admin: Persetujuan Publikasi)
                                                      ▼
                                        [IZIN_PUBLIKASI = DISETUJUI]
                                          (Tampil di Portal Publik)
```

---

## 5. Kontrak Mutasi & Validasi (Server Actions / Route Handlers)

1. Setiap input dari klien divalidasi dengan **Zod schema** di lapisan Application DTO sebelum masuk ke Use Case.
2. Setiap *Use Case* mengembalikan `Result<OutputDTO, DomainError>`, bukan melempar exception mentah untuk *expected business errors*.
3. *Server Actions* memetakan `Result` menjadi respons terstandarisasi `{ ok: true, data }` atau `{ ok: false, code, message, fieldErrors }`.
4. Portal Publik menggunakan *read-only adapter* yang hanya melakukan `SELECT` pada kolom non-sensitif dengan filter wajib `verificationStatus = 'TERVERIFIKASI'` dan `publicationStatus = 'DISETUJUI'`.
