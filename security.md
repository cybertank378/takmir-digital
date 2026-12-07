# Security Architecture & ISO/IEC 27001:2022 Controls — TakmirDigital

Dokumen ini menetapkan standar keamanan wajib untuk seluruh siklus pengembangan dan operasional **TakmirDigital** mengacu pada **ISO/IEC 27001:2022 Annex A** dan **OWASP Top 10**.

---

## 1. Autentikasi & Manajemen Sesi (A.8.2, A.8.5)

1. **Password Hashing:**
   - Wajib menggunakan **Argon2id** (parameter minimum: memory 64 MiB, iterations 3, parallelism 1) atau **bcrypt** (cost ≥ 12).
   - Panjang password minimum **12 karakter** (ditegakkan di Zod DTO & Domain Value Object `Password`).
   - Dilarang keras menyimpan password dalam *plaintext* atau mencetaknya di log.
2. **Session & Cookie Security:**
   - Gunakan sesi server-side atau JWT bertanda tangan (HS256/EdDSA) dalam cookie dengan flag wajib: `HttpOnly`, `Secure` (di produksi HTTPS), `SameSite=Lax`, dan `Path=/`.
   - Setiap akun memiliki kolom `sessionVersion` (integer). Saat password direset, akun dinonaktifkan, atau peran diubah, `sessionVersion` dinaikkan sehingga seluruh sesi lama otomatis tidak valid.
   - **Mode Pengujian (`temporaryLogin`):** Fitur akses demo di HTML lama **dilarang keras** ada di kode produksi.
3. **Proteksi OTP & Reset Password:**
   - Kode verifikasi 6 digit dihasilkan via `crypto.randomInt(100000, 999999)` (CSPRNG), disimpan dalam bentuk **SHA-256 hash** (bukan plaintext), dan kedaluwarsa dalam **15 menit**.
   - Terapkan *rate limiting* & *account lockout*: maksimal **5 kali gagal verifikasi OTP** → kunci permintaan selama **15 menit** (`resetAttempts`, `resetLockUntil`).
   - Respons *Forgot Password* harus generik (*anti-enumeration*): jangan ungkapkan apakah email terdaftar atau tidak.

---

## 2. Otorisasi, RBAC & Pencegahan IDOR (A.5.15, A.8.3)

1. **Defense in Depth:** Pengecekan otorisasi **tidak boleh** hanya dilakukan di middleware atau UI. Setiap *Use Case* wajib memverifikasi `actor.role` dan kepemilikan sumber daya (*resource ownership*).
2. **Tenant / Mosque Isolation (Anti-IDOR):**
   - Akun `PENGURUS_MASJID` hanya boleh membaca dan memodifikasi data dengan `mosqueId === actor.mosqueId`.
   - Permintaan dengan `mosqueId` milik masjid lain wajib ditolak dengan `ForbiddenError` (HTTP 403) dan dicatat ke `AuditLog`.
3. **Pemisahan Tugas (Segregation of Duties):**
   - `ADMIN_LTMNU` hanya dapat melakukan pemeriksaan dan memberikan rekomendasi (`DIREKOMENDASIKAN` / `PERLU_REVISI`).
   - Hanya `SUPER_ADMIN` yang berhak menetapkan keputusan akhir (`TERVERIFIKASI`), menyetujui publikasi (`DISETUJUI`), serta mengelola akun pengguna.

---

## 3. Privasi Data (PII) & Proyeksi Portal Publik (A.5.34, A.8.11)

1. **Klasifikasi Data Sensitif (PII):** NIK pengurus, nomor HP/WhatsApp pribadi, email pribadi pengurus, alamat domisili pribadi, `passwordHash`, token reset, catatan internal admin, dan dokumen legalitas/SK.
2. **Isolasi Portal Publik:**
   - Query Portal Publik wajib menggunakan *explicit Prisma `select`* (bukan `include` atau `findMany()` penuh) yang hanya mengekstrak field publik: Nama Masjid, Jenis, Kecamatan, Kelurahan, Alamat Ringkas, Koordinat valid, Status Verifikasi, dan Foto Cover.
   - API ekspor CSV publik wajib memfilter karakter formula injection (`=`, `+`, `-`, `@` di awal sel di-prefix apostrof atau di-escape) untuk mencegah **CSV Formula Injection**.

---

## 4. Keamanan Unggah File & Penyimpanan (A.8.24, A.8.26)

1. **Validasi Berlapis:**
   - Batasi ukuran file maksimal **5 MB** per gambar dan **10 MB** untuk dokumen PDF.
   - Validasi tipe file menggunakan **magic bytes** (bukan hanya ekstensi nama file atau header `Content-Type` klien).
   - Tolak SVG yang mengandung `<script>`, `onload`, atau *event handler* berbahaya (sanitasi ketat atau konversi ke WebP/PNG untuk Logo Masjid).
2. **Penyimpanan Privat (Local Disk / MinIO):**
   - Simpan file di luar folder `public/` dengan nama file acak (`UUIDv4` + ekstensi tervalidasi) untuk mencegah *Path Traversal* (`../`) dan *Remote Code Execution*.
   - Akses dokumen internal (SK Pengurus, AIW/Legalitas) dilayani melalui endpoint terautentikasi (`/api/files/[documentId]`) yang memeriksa hak akses sebelum melakukan *streaming* file dengan header `Content-Disposition: inline` / `attachment` dan `X-Content-Type-Options: nosniff`.

---

## 5. Proteksi Injeksi, XSS, CSRF & Header HTTP (A.8.25, A.8.28)

1. **SQL Injection:** Seluruh query menggunakan Prisma ORM berparameter. Dilarang menyusun string SQL mentah dengan interpolasi variabel.
2. **XSS Prevention:** Gunakan *auto-escaping* React; dilarang menggunakan `dangerouslySetInnerHTML` untuk input pengguna. Hapus pola `innerHTML` yang ada pada prototipe HTML lama.
3. **CSRF Protection:** Manfaatkan proteksi CSRF bawaan Next.js Server Actions + validasi header `Origin`/`Host` pada seluruh Route Handler mutasi.
4. **Security Headers (`next.config.ts`):**
   - `Content-Security-Policy` (izinkan tile OpenStreetMap/Leaflet secara eksplisit, blokir `unsafe-eval`).
   - `Strict-Transport-Security: max-age=31536000; includeSubDomains`
   - `X-Content-Type-Options: nosniff`
   - `X-Frame-Options: DENY`
   - `Referrer-Policy: strict-origin-when-cross-origin`

---

## 6. Audit Logging & Pemantauan (A.8.15)

Setiap aksi kritis wajib menulis entri *append-only* ke tabel `audit_logs`:
- Login berhasil/gagal, logout, permintaan & penyelesaian reset password.
- Pembuatan, perubahan peran, dan penonaktifan akun oleh Super Admin.
- Pengajuan verifikasi, pemeriksaan Admin LTMNU, persetujuan/penolakan Super Admin, dan keputusan publikasi.
- Penghapusan (*soft delete*) data takmir atau fasilitas.
- Alamat IP dicatat dalam bentuk **salted SHA-256 hash (`ipHash`)** untuk menjaga privasi sekaligus mendukung investigasi insiden.

---

## 7. Checklist Audit Rilis (Release Security Gate)

Sebelum setiap rilis ke produksi, pastikan:
- [ ] `npm audit --audit-level=high` bebas dari kerentanan kritis/tinggi.
- [ ] Tidak ada rahasia/kredensial (*hardcoded secrets*) di repositori (`DATABASE_URL`, `SESSION_SECRET`, `SMTP_PASS` hanya dari environment variables).
- [ ] Endpoint publik terverifikasi tidak membocorkan PII dalam payload JSON maupun RSC props.
- [ ] Seluruh integration test RBAC (401 Unauthenticated & 403 Forbidden) lulus 100%.
---

## 8. Mandatory Automated Security Review Skill (`iso27001-security-review`)

Setiap perubahan pada Next.js App Router, Server Actions, Route Handlers (`src/app/api/**`), `src/proxy.ts` / middleware, Prisma schema/queries, autentikasi/otorisasi, atau `package.json` wajib melalui review menggunakan aturan lengkap pada `skills/iso27001-security-review/SKILL.md`.

### Ringkasan Guardrails Agen
1. **Dilarang** menjalankan pemindaian intrusif atau perintah destruktif terhadap URL produksi, database live, atau data pengguna asli.
2. **Dilarang** mencetak, menyalin, atau menyimpan rahasia/token `.env` asli pada `SKILL.md`, diff, fixture test, maupun ringkasan review.
3. **Human-in-the-Loop Gate:** Sajikan perbaikan sebagai diff yang dapat ditinjau lengkap dengan pemetaan kontrol ISO 27001 & OWASP; jangan *auto-commit*, *push*, atau *merge* ke branch terlindungi tanpa persetujuan eksplisit.

### Format Output Audit Wajib (Annex A.8.32)
Setiap audit kode atau *diff review* wajib melaporkan:
1. **ISO 27001 & OWASP Security Review Summary** (`PASS | PASS WITH NOTES | BLOCKED`, daftar kontrol Annex A yang dievaluasi, dan fokus OWASP).
2. **Findings** (Severity, Mapping ISO/OWASP, `file:line`, Risk, dan Remediation konkret).
3. **Change Management & Audit Evidence** (Security Impact Summary, Verification Steps, dan catatan rollback).
