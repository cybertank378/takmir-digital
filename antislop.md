# Anti-Slop UI/UX & Engineering Craftsmanship Guidelines — TakmirDigital

Dokumen ini mencegah tampilan dan kode "AI slop" (generik, penuh gradasi neon/ungu, padding berlebihan, *microcopy* klise, dan abstraksi kode yang tidak perlu) agar **TakmirDigital** terasa autentik, berwibawa, cepat, dan mudah digunakan oleh pengurus masjid lintas usia di Kota Tangerang.

---

## 1. Identitas Visual & Palet Warna (Bukan Template AI Generik)

Gunakan palet resmi LTMNU Kota Tangerang yang sudah terbukti pada prototipe final:
- **Primary Deep Emerald:** `#064d36` (Header, Sidebar Admin/Pengurus)
- **Primary NU Green:** `#16734f` / `#078447` (Tombol utama, tab aktif, progres)
- **Secondary Teal Accent:** `#0b8c87` (Focus ring input, aksen sekunder)
- **Surface Canvas:** `#f4f7f5` (Latar halaman yang tenang dan rendah silau)
- **Card Surface:** `#ffffff` dengan border tegas `1px solid #e2e8f0`
- **Soft Tint:** `#eaf5ef` (Badge aktif, sorotan halus) & `#fff3d8` (Badge bidang/peringatan)
- **Ink & Muted:** `#172b24` (Teks utama kontras tinggi) & `#64748b` (Label/meta)

### Larangan Visual (Strict Bans)
- **DILARANG** menggunakan palet ungu/indigo/violet generik, gradasi pelangi, *glow/neon shadow*, atau *glassmorphism* berlebihan yang menurunkan keterbacaan.
- **DILARANG** menggunakan emoji dekoratif acak sebagai pengganti ikon UI; gunakan set ikon vektor konsisten (**Lucide React**) dengan ketebalan *stroke* seragam (`1.75px`).
- **DILARANG** memasang *hero section* raksasa yang mendorong data penting keluar dari *viewport* pertama. Di Portal Publik maupun Dashboard, angka kunci dan aksi utama harus langsung terlihat (*above the fold*).

---

## 2. Tipografi, Kepadatan Informasi & Aksesibilitas

1. **Skala Tipografi Terukur:** Gunakan `Inter` (atau *system-ui sans-serif*) dengan *tabular numerals* (`tabular-nums`) pada seluruh angka statistik, jumlah fasilitas, dan persentase agar kolom tabel sejajar rapi.
2. **Ramah Pengurus Lintas Usia:**
   - Ukuran teks input dan isi minimal `14px` (`text-sm`), tinggi area sentuh tombol & input minimal `44px` (`min-h-11`).
   - Label formulir selalu berada di atas input (*top-aligned*), jelas menandai kolom wajib (`*`), dan menyertakan pesan error spesifik tepat di bawah field terkait.
3. **Responsivitas Nyata (Mobile-First):**
   - Form 2 kolom di desktop otomatis menjadi 1 kolom di layar `< 768px`.
   - Tabel data lebar dibungkus container *horizontal scroll* yang rapi atau bertransformasi menjadi daftar kartu pada layar HP.

---

## 3. Standar Copywriting Bahasa Indonesia (Anti-Buzzword)

- Gunakan Bahasa Indonesia baku (EYD) yang lugas, sopan, dan sesuai istilah kemasjidan NU (*Masa Khidmat*, *Takmir*, *Amanah Organisasi*, *Idarah/Imarah/Riayah*).
- **Hindari kalimat klise/basa-basi:**
  - Salah: *"Selamat datang di revolusi digitalisasi masjid masa depan yang revolusioner!"*
  - Benar: *"Kelola profil, pengurus, fasilitas, dan kegiatan masjid Anda di TakmirDigital."*
- **State Kosong (*Empty State*) yang Membantu:** Selalu jelaskan kondisi dan tindakan berikutnya, misal: *"Belum ada amanah NU yang ditambahkan. Pilih nama takmir di atas untuk mencatat amanah baru."*
- **Konfirmasi Destruktif:** Aksi hapus/tolak selalu memakai dialog konfirmasi kustom yang menyebutkan nama objeknya, bukan `window.alert()` / `window.confirm()` bawaan browser.

---

## 4. Disiplin Kode & Atomic Design (Anti Code-Slop)

1. **Custom Atomic Wrappers:** Bangun komponen dasar di `src/shared-ui/components/` dan `src/sections/<module>/atoms/` (`Button.tsx`, `TextInput.tsx`, `SelectField.tsx`, `Badge.tsx`, `Card.tsx`, `ProgressBar.tsx`). Komponen `molecules` dan `organisms` wajib menyusun dari atom ini, bukan menduplikasi kelas Tailwind panjang di banyak tempat.
2. **Tanpa Abstraksi Kosong:**
   - Jangan membuat *wrapper* atau *factory* yang hanya meneruskan 1 baris panggilan tanpa nilai tambah.
   - Jangan membuat komentar redundan yang hanya mengulang nama fungsi (misal `// get user by id` di atas `getUserById()`). Komentar hanya untuk menjelaskan *mengapa* (invariant bisnis / *edge case*).
3. **Kebersihan File:**
   - **Zero `index.ts` barrel files.** Impor langsung ke file konkretnya.
   - **Zero `any` dan zero `@ts-ignore`.**
   - **Zero dead code:** Hapus kode prototipe/simulasi (`alert('simulasi')`, dummy array statis di komponen produksi) saat integrasi selesai.
