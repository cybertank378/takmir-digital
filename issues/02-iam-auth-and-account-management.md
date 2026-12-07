# ISSUE-02: Identity & Access Management (Auth, OTP, Reset Password & Manajemen Akun)

**Bounded Context:** `iam`  
**Prioritas:** P0 (Blocker)  
**Dependensi:** ISSUE-01  

---

## Deskripsi

Membangun seluruh alur autentikasi pengurus/admin (Registrasi + Verifikasi OTP Email 6 digit, Login/Logout, Lupa/Reset Password 15 menit dengan proteksi lockout) serta halaman **Manajemen Akun** khusus `SUPER_ADMIN`.

---

## Tugas Teknis (Tasks)

1. **Domain Layer (`src/modules/iam/domain`):**
   - Value Objects: `Email`, `Username` (4–30 char `[a-zA-Z0-9._-]`), `PlainPassword` (min. 12 char), `PhoneNumber`.
   - Entity `User` (aturan `sessionVersion` increment saat reset password / nonaktif, aturan `PENGURUS_MASJID` wajib terhubung ke `mosqueId`).
   - Entity `AuthToken` (aturan masa berlaku 15 menit, maksimal 5 percobaan gagal → lockout 15 menit).
   - Port `UserRepositoryPort`, `AuthTokenRepositoryPort`, `PasswordHasherPort`, `EmailSenderPort`, `SessionManagerPort`.
2. **Application Layer (`src/modules/iam/application`):**
   - `RegisterPengurusUseCase`: membuat `Mosque` awal + `User` + `AuthToken` (6 digit OTP) dalam 1 transaksi + kirim email.
   - `VerifyEmailOtpUseCase`: validasi hash OTP & aktivasi akun pengurus.
   - `LoginUseCase` & `LogoutUseCase`: verifikasi Argon2id, buat sesi cookie `HttpOnly` + `SameSite=Lax`, catat `lastLoginAt` & `AuditLog`.
   - `RequestPasswordResetUseCase` (respons anti-enumeration) & `ResetPasswordUseCase` (validasi OTP, update hash, increment `sessionVersion`).
   - `GetAccountDashboardUseCase`, `AdminCreateAccountUseCase`, `AdminUpdateAccountUseCase` (khusus `SUPER_ADMIN`).
3. **Infrastructure Layer (`src/modules/iam/infrastructure`):**
   - `PrismaUserRepository`, `PrismaAuthTokenRepository`, `Argon2PasswordHasher`, `NodemailerEmailAdapter` (dengan fallback console logger untuk dev lokal).
4. **Presentation & App Router:**
   - Halaman `/login` dengan tab Login, Daftar Akun (dropdown dinamis 13 Kecamatan → Kelurahan Kota Tangerang), Verifikasi OTP 6 digit, Lupa Password, dan Reset Password.
   - Halaman `/admin/akun` dengan 4 kartu statistik, filter pencarian/peran, tabel daftar akun, dan form Tambah/Edit Akun.

---

## Skenario Pengujian (TDD — Vitest)

- [ ] Unit test `RegisterPengurusUseCase`: menolak password < 12 karakter, email/username duplikat, atau kecamatan/kelurahan tidak valid.
- [ ] Unit test `VerifyEmailOtpUseCase`: gagal jika OTP salah/kedaluwarsa; mengunci akun setelah 5 kali percobaan gagal.
- [ ] Unit test `ResetPasswordUseCase`: menaikkan `sessionVersion` sehingga sesi lama tertolak.
- [ ] Unit test `AdminCreateAccountUseCase`: menolak jika dipanggil oleh `ADMIN_LTMNU` atau `PENGURUS_MASJID` (ForbiddenError); menolak `PENGURUS_MASJID` tanpa `mosqueId`.
- [ ] Integration test `PrismaUserRepository` untuk query filter & statistik akun.

---

## Acceptance Criteria

- [ ] Seluruh alur Register → Verify OTP → Login → Logout → Forgot/Reset Password berjalan *end-to-end*.
- [ ] Tidak ada tombol *temporary login* / bypass autentikasi pada kode produksi.
- [ ] Super Admin dapat menambah, mencari, memfilter, mengedit peran/status akun, dan setiap aksi tercatat di `AuditLog`.
