export interface ReferenceSeedItem {
  readonly type: string;
  readonly code: string;
  readonly label: string;
  readonly sortOrder: number;
}

function buildGroup(type: string, items: readonly [string, string][]): ReferenceSeedItem[] {
  return items.map(([code, label], index) => ({
    type,
    code,
    label,
    sortOrder: index + 1,
  }));
}

/**
 * 120 Reference Items aligned with requirement.md forms (Mosque Profile, Takmir, NU Amanah, Facility).
 */
export const REFERENCE_SEED_ITEMS: readonly ReferenceSeedItem[] = [
  ...buildGroup("KE_NU_AN_IDENTITY", [
    ["MASJID_NU_STRUKTURAL", "Masjid NU Struktural"],
    ["MASJID_NU_KULTURAL", "Masjid NU Kultural"],
    ["MASJID_PESANTREN_NU", "Masjid Pondok Pesantren NU"],
    ["MASJID_WARGA_NAHDLIYIN", "Masjid Warga Nahdliyin"],
  ]),
  ...buildGroup("STRUKTUR_NU", [
    ["PBNU", "PBNU"],
    ["PWNU", "PWNU"],
    ["PCNU", "PCNU"],
    ["MWCNU", "MWCNU"],
    ["RANTING_NU", "Ranting NU"],
    ["LEMBAGA_NU", "Lembaga NU"],
    ["BANOM_NU", "Banom NU"],
    ["LAINNYA", "Lainnya"],
  ]),
  ...buildGroup("AMALIAH_ASWAJA", [
    ["QUNUT_SUBUH", "Qunut Subuh"],
    ["ZIKIR_BERJAMAAH", "Zikir Berjamaah"],
    ["DOA_BERSAMA", "Doa Bersama"],
    ["TAHLILAN", "Tahlilan"],
    ["YASINAN", "Yasinan"],
    ["ISTIGHATSAH", "Istighatsah"],
    ["WIRID", "Wirid"],
    ["LAINNYA", "Lainnya"],
  ]),
  ...buildGroup("TRADISI_KEGIATAN", [
    ["MAULID_NABI", "Peringatan Maulid Nabi SAW"],
    ["ISRA_MIRAJ", "Peringatan Isra Mi'raj"],
    ["HAUL_MASAYIKH", "Haul Masayikh & Pendiri"],
    ["SHOLAWAT_NARIYAH", "Pembacaan Sholawat Nariyah"],
    ["MANAQIB", "Manaqib Syekh Abdul Qadir Al-Jailani"],
    ["BARZANJI_DIBA", "Pembacaan Al-Barzanji / Ad-Diba'i"],
    ["ZIARAH_KUBUR", "Ziarah Kubur Bersama"],
    ["TARAWIH_23", "Shalat Tarawih 20 + 3 Witir"],
  ]),
  ...buildGroup("MAZHAB_FIKIH", [
    ["SYAFII", "Mazhab Syafi'i"],
    ["HANAFI", "Mazhab Hanafi"],
    ["MALIKI", "Mazhab Maliki"],
    ["HANBALI", "Mazhab Hanbali"],
  ]),
  ...buildGroup("PEDOMAN_AKIDAH", [
    ["ASYARIYAH_MATURIDIYAH", "Ahlussunnah wal Jamaah (Asy'ariyah & Maturidiyah)"],
  ]),
  ...buildGroup("RUJUKAN_TASAWUF", [
    ["AL_GHAZALI_AL_JUNAID", "Imam Al-Ghazali & Imam Al-Junaid Al-Baghdadi"],
  ]),
  ...buildGroup("TIPOLOGI_MASJID", [
    ["MASJID_RAYA", "Masjid Raya"],
    ["MASJID_AGUNG", "Masjid Agung"],
    ["MASJID_BESAR", "Masjid Besar (Kecamatan)"],
    ["MASJID_JAMI", "Masjid Jami'"],
    ["MASJID_PUBLIK", "Masjid di Tempat Publik"],
    ["MASJID_BERSEJARAH", "Masjid Bersejarah"],
  ]),
  ...buildGroup("KARAKTERISTIK_LINGKUNGAN", [
    ["PERKOTAAN_PADAT", "Kawasan Perkotaan Padat"],
    ["PERUMAHAN", "Kompleks Perumahan / Klaster"],
    ["PERKAMPUNGAN", "Perkampungan Warga"],
    ["PASAR_NIAGA", "Kawasan Pasar / Sentra Niaga"],
    ["PERKANTORAN", "Kawasan Perkantoran"],
    ["INDUSTRI", "Kawasan Industri / Pabrik"],
    ["PENDIDIKAN", "Lingkungan Pendidikan / Kampus"],
    ["PESANTREN", "Lingkungan Pondok Pesantren"],
    ["JALAN_PROTOKOL", "Tepi Jalan Protokol / Arteri"],
    ["BANDARA_TERMINAL", "Sekitar Bandara / Terminal / Stasiun"],
  ]),
  ...buildGroup("FUNGSI_UTAMA_MASJID", [
    ["IBADAH_HARIAN_JUMAT", "Ibadah Mahdhah Harian & Shalat Jumat"],
    ["PENDIDIKAN_TPQ_MADIN", "Pendidikan Al-Qur'an (TPQ/Madin)"],
    ["MAJELIS_TAKLIM", "Majelis Taklim & Pengajian Rutin"],
    ["SOSIAL_ZISWAF", "Layanan Sosial & Pengelolaan ZISWAF"],
    ["PEMBERDAYAAN_EKONOMI", "Pemberdayaan Ekonomi Umat"],
    ["KADERISASI_PEMUDA", "Pembinaan Remaja & Pemuda Masjid"],
    ["PELESTARIAN_TRADISI_NU", "Pelestarian Tradisi Keagamaan Aswaja"],
    ["TANGGAP_BENCANA", "Posko Sosial & Kesiapsiagaan Lingkungan"],
  ]),
  ...buildGroup("STATUS_TANAH", [
    ["WAKAF_BERSERTIFIKAT", "Wakaf (Bersertifikat AIW/BPN)"],
    ["WAKAF_PROSES", "Wakaf (Dalam Proses Sertifikasi)"],
    ["HIBAH", "Hibah Masyarakat / Pemerintah"],
    ["MILIK_YAYASAN", "Milik Yayasan / Perkumpulan NU"],
    ["FASOS_FASUM", "Fasos / Fasum Pemerintah Daerah"],
  ]),
  ...buildGroup("STATUS_BANGUNAN", [
    ["PERMANEN", "Bangunan Permanen"],
    ["SEMI_PERMANEN", "Bangunan Semi Permanen"],
    ["DALAM_RENOVASI", "Sedang Dalam Pembangunan / Renovasi"],
  ]),
  ...buildGroup("PENDIDIKAN_TERAKHIR", [
    ["SD_MI", "SD / MI"],
    ["SMP_MTS", "SMP / MTs"],
    ["SMA_MA_SMK", "SMA / MA / SMK"],
    ["D1_D3", "Diploma (D1–D3)"],
    ["S1", "Sarjana (S1)"],
    ["S2", "Magister (S2)"],
    ["S3", "Doktor (S3)"],
  ]),
  ...buildGroup("JABATAN_TAKMIR", [
    ["KETUA_DKM", "Ketua DKM / Takmir"],
    ["WAKIL_KETUA", "Wakil Ketua"],
    ["SEKRETARIS", "Sekretaris"],
    ["BENDAHARA", "Bendahara"],
    ["IMAM_RAWATIB", "Imam Rawatib"],
    ["KHATIB", "Khatib"],
    ["MUADZIN", "Muadzin"],
    ["MARBOT", "Marbot / Penjaga Masjid"],
    ["ANGGOTA_SEKSI", "Koordinator / Anggota Seksi"],
  ]),
  ...buildGroup("BIDANG_TAKMIR", [
    ["IDARAH", "Idarah (Manajemen & Administrasi)"],
    ["IMARAH", "Imarah (Pemakmuran & Ibadah)"],
    ["RIAYAH", "Riayah (Pemeliharaan & Fisik)"],
    ["DAKWAH", "Dakwah & Kajian"],
    ["PENDIDIKAN", "Pendidikan & TPQ"],
    ["SOSIAL", "Sosial & ZISWAF"],
    ["PEMBERDAYAAN", "Pemberdayaan Ekonomi"],
  ]),
  ...buildGroup("KOMPETENSI_TAKMIR", [
    ["MANAJEMEN_MASJID", "Manajemen & Tata Kelola Masjid"],
    ["KEUANGAN_AKUNTANSI", "Keuangan & Akuntansi ZISWAF"],
    ["DAKWAH_CERAMAH", "Dakwah & Ceramah Agama"],
    ["TAHFIDZ_QIRAAT", "Tahfidz & Qira'at Al-Qur'an"],
    ["PENDIDIKAN_REMAJA", "Pembinaan Anak & Remaja"],
    ["TEKNOLOGI_IT", "Teknologi Informasi & Digital"],
    ["MEDIA_PUBLIKASI", "Media, Desain & Publikasi"],
    ["HUKUM_WAKAF", "Legalitas & Pertanahan Wakaf"],
    ["TEKNIK_BANGUNAN", "Pemeliharaan Bangunan & MEP"],
    ["SOSIAL_KEMASYARAKATAN", "Tanggap Sosial & Kemasyarakatan"],
  ]),
  ...buildGroup("ORG_NU", [
    ["PBNU", "PBNU (Pengurus Besar NU)"],
    ["PWNU", "PWNU Banten"],
    ["PCNU", "PCNU Kota Tangerang"],
    ["MWCNU", "MWCNU Kecamatan"],
    ["PRNU", "PRNU (Pengurus Ranting NU)"],
  ]),
  ...buildGroup("ORG_BANOM", [
    ["MUSLIMAT_NU", "Muslimat NU"],
    ["FATAYAT_NU", "Fatayat NU"],
    ["GP_ANSOR", "GP Ansor"],
    ["BANSER", "Banser"],
    ["IPNU", "IPNU"],
    ["IPPNU", "IPPNU"],
    ["PMII", "PMII"],
    ["PAGAR_NUSA", "Pagar Nusa"],
    ["JATMAN", "JATMAN"],
  ]),
  ...buildGroup("ORG_LEMBAGA", [
    ["LTMNU", "LTMNU (Lembaga Takmir Masjid NU)"],
    ["LDNU", "LDNU (Lembaga Dakwah NU)"],
    ["LP_MAARIF", "LP Ma'arif NU"],
    ["RMI_NU", "RMI NU (Rabithah Ma'ahid Islamiyah)"],
    ["LAZISNU", "LAZISNU"],
    ["LWPNU", "LWPNU (Lembaga Wakaf dan Pertanahan NU)"],
    ["LBMNU", "LBMNU (Lembaga Bahtsul Masail NU)"],
  ]),
];
