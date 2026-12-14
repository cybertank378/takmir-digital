export const ACTIVITY_SECTION_LABELS: Readonly<Record<string, string>> = {
    A: "Bidang Idarah (Administrasi & Manajemen)",
    B: "Bidang Imarah (Ibadah & Kemakmuran)",
    C: "Bidang Ri'ayah (Pemeliharaan & Fasilitas)",
    D: "Bidang Pendidikan & Kaderisasi",
    E: "Bidang Sosial & Pemberdayaan Ekonomi",
    F: "Bidang Ke-NU-an & Aswaja",
    G: "Bidang Digitalisasi & Informasi",
};

export const ACTIVITY_QUESTION_LABELS: Readonly<Record<string, string>> = {
    A1: "Struktur kepengurusan takmir resmi dan aktif",
    A2: "Program kerja tahunan dan rapat evaluasi rutin",
    A3: "Laporan keuangan transparan dan diumumkan ke jamaah",
    A4: "Inventarisasi aset dan dokumen legalitas masjid tertib",
    A5: "Administrasi surat-menyurat dan kesekretariatan aktif",

    B1: "Sholat fardhu berjamaah 5 waktu secara rutin",
    B2: "Penyelenggaraan sholat Jumat dan khutbah terjadwal",
    B3: "Pengajian rutin harian/mingguan (Kitab Kuning / Tafsir / Fiqh)",
    B4: "Peringatan Hari Besar Islam (PHBI) secara berkala",
    B5: "Kegiatan khusus bulan Ramadhan (Tarawih, Tadarus, I'tikaf)",
    B6: "Pelaksanaan sholat Idul Fitri dan Idul Adha",
    B7: "Layanan bimbingan ibadah dan konsultasi keagamaan",

    C1: "Kebersihan ruang utama, tempat wudhu, dan toilet terjaga",
    C2: "Perawatan rutin bangunan, sound system, dan kelistrikan",
    C3: "Ketersediaan fasilitas ramah disabilitas dan lansia",
    C4: "Penataan area parkir dan keamanan lingkungan masjid",
    C5: "Pengelolaan lingkungan hijau, sanitasi, dan pengelolaan sampah",

    D1: "Penyelenggaraan TPQ / TPA / Madrasah Diniyah",
    D2: "Pembinaan remaja masjid dan kaderisasi pemuda",
    D3: "Program tahsin, tahfidz, dan pemberantasan buta huruf Al-Qur'an",
    D4: "Pelatihan khatib, bilal, dan muadzin",
    D5: "Perpustakaan masjid atau pojok literasi Islami",

    E1: "Pengelolaan zakat, infaq, sedekah, dan wakaf (ZISWAF)",
    E2: "Santunan yatim piatu, dhuafa, dan bakti sosial warga",
    E3: "Layanan sosial kemasyarakatan (jenazah / ambulans / tanggap bencana)",
    E4: "Pemberdayaan ekonomi jamaah / koperasi / UMKM masjid",
    E5: "Penyelenggaraan pemotongan dan distribusi hewan kurban",

    F1: "Amaliyah Aswaja An-Nahdliyah rutin (Tahlilan, Yasinan, Istighotsah)",
    F2: "Pembacaan Maulid Nabi (Diba', Barzanji, Simtudduror) dan Manaqib",
    F3: "Sinergi aktif dengan LTMNU, MWC NU, dan Ranting NU setempat",
    F4: "Pemasangan identitas, kalender, dan atribut resmi NU/LTMNU",
    F5: "Penguatan wawasan kebangsaan dan moderasi beragama",

    G1: "Pemanfaatan media sosial resmi untuk syiar dan informasi masjid",
    G2: "Sistem informasi jadwal sholat dan pengumuman digital",
    G3: "Transparansi donasi digital (QRIS / rekening resmi masjid)",
    G4: "Pembaruan data profil masjid secara berkala di Takmir Digital",
};

export function resolveActivitySectionLabel(sectionCode: string): string {
    const normalized = sectionCode.trim().toUpperCase();
    return ACTIVITY_SECTION_LABELS[normalized] ?? `Bidang ${normalized}`;
}

export function resolveActivityQuestionLabel(questionCode: string): string {
    const normalized = questionCode.trim().toUpperCase();
    return ACTIVITY_QUESTION_LABELS[normalized] ?? `Program ${normalized}`;
}