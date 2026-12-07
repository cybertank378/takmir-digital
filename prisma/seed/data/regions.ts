export interface DistrictSeedData {
  readonly code: string;
  readonly name: string;
  readonly subDistricts: readonly {
    readonly code: string;
    readonly name: string;
  }[];
}

/**
 * Official 13 Districts (Kecamatan) and 104 Sub-Districts (Kelurahan)
 * of Kota Tangerang (BPS Code 3671).
 */
export const KOTA_TANGERANG_DISTRICTS: readonly DistrictSeedData[] = [
  {
    code: "367101",
    name: "Tangerang",
    subDistricts: [
      { code: "3671011001", name: "Sukasari" },
      { code: "3671011002", name: "Sukarasa" },
      { code: "3671011003", name: "Sukaasih" },
      { code: "3671011004", name: "Tanah Tinggi" },
      { code: "3671011005", name: "Buaran Indah" },
      { code: "3671011006", name: "Babakan" },
      { code: "3671011007", name: "Cikokol" },
      { code: "3671011008", name: "Kelapa Indah" },
    ],
  },
  {
    code: "367102",
    name: "Jatiuwung",
    subDistricts: [
      { code: "3671021001", name: "Keroncong" },
      { code: "3671021002", name: "Jatake" },
      { code: "3671021003", name: "Pasir Jaya" },
      { code: "3671021004", name: "Gandasari" },
      { code: "3671021005", name: "Manis Jaya" },
      { code: "3671021006", name: "Alam Jaya" },
    ],
  },
  {
    code: "367103",
    name: "Batuceper",
    subDistricts: [
      { code: "3671031001", name: "Batuceper" },
      { code: "3671031002", name: "Batujaya" },
      { code: "3671031003", name: "Batusari" },
      { code: "3671031004", name: "Kebon Besar" },
      { code: "3671031005", name: "Poris Gaga" },
      { code: "3671031006", name: "Poris Gaga Baru" },
      { code: "3671031007", name: "Poris Jaya" },
    ],
  },
  {
    code: "367104",
    name: "Benda",
    subDistricts: [
      { code: "3671041001", name: "Belendung" },
      { code: "3671041002", name: "Benda" },
      { code: "3671041003", name: "Jurumudi" },
      { code: "3671041004", name: "Jurumudi Baru" },
      { code: "3671041005", name: "Pajang" },
    ],
  },
  {
    code: "367105",
    name: "Cipondoh",
    subDistricts: [
      { code: "3671051001", name: "Cipondoh" },
      { code: "3671051002", name: "Cipondoh Indah" },
      { code: "3671051003", name: "Cipondoh Makmur" },
      { code: "3671051004", name: "Gondrong" },
      { code: "3671051005", name: "Kenanga" },
      { code: "3671051006", name: "Ketapang" },
      { code: "3671051007", name: "Petir" },
      { code: "3671051008", name: "Poris Plawad" },
      { code: "3671051009", name: "Poris Plawad Indah" },
      { code: "3671051010", name: "Poris Plawad Utara" },
    ],
  },
  {
    code: "367106",
    name: "Ciledug",
    subDistricts: [
      { code: "3671061001", name: "Paninggilan" },
      { code: "3671061002", name: "Paninggilan Utara" },
      { code: "3671061003", name: "Parung Serab" },
      { code: "3671061004", name: "Sudimara Barat" },
      { code: "3671061005", name: "Sudimara Jaya" },
      { code: "3671061006", name: "Sudimara Selatan" },
      { code: "3671061007", name: "Sudimara Timur" },
      { code: "3671061008", name: "Tajur" },
    ],
  },
  {
    code: "367107",
    name: "Karawaci",
    subDistricts: [
      { code: "3671071001", name: "Bojong Jaya" },
      { code: "3671071002", name: "Bugel" },
      { code: "3671071003", name: "Cimone" },
      { code: "3671071004", name: "Cimone Jaya" },
      { code: "3671071005", name: "Gerendeng" },
      { code: "3671071006", name: "Karawaci" },
      { code: "3671071007", name: "Karawaci Baru" },
      { code: "3671071008", name: "Koang Jaya" },
      { code: "3671071009", name: "Margasari" },
      { code: "3671071010", name: "Nambo Jaya" },
      { code: "3671071011", name: "Nusa Jaya" },
      { code: "3671071012", name: "Pabuaran" },
      { code: "3671071013", name: "Pabuaran Tumpeng" },
      { code: "3671071014", name: "Pasar Baru" },
      { code: "3671071015", name: "Sukajadi" },
      { code: "3671071016", name: "Sumur Pacing" },
    ],
  },
  {
    code: "367108",
    name: "Periuk",
    subDistricts: [
      { code: "3671081001", name: "Gebang Raya" },
      { code: "3671081002", name: "Gembor" },
      { code: "3671081003", name: "Periuk" },
      { code: "3671081004", name: "Periuk Jaya" },
      { code: "3671081005", name: "Sangiang Jaya" },
    ],
  },
  {
    code: "367109",
    name: "Cibodas",
    subDistricts: [
      { code: "3671091001", name: "Cibodas" },
      { code: "3671091002", name: "Cibodas Baru" },
      { code: "3671091003", name: "Cibodasari" },
      { code: "3671091004", name: "Jatiuwung" },
      { code: "3671091005", name: "Panunggangan Barat" },
      { code: "3671091006", name: "Uwung Jaya" },
    ],
  },
  {
    code: "367110",
    name: "Neglasari",
    subDistricts: [
      { code: "3671101001", name: "Karang Anyar" },
      { code: "3671101002", name: "Karangsari" },
      { code: "3671101003", name: "Kedaung Baru" },
      { code: "3671101004", name: "Kedaung Wetan" },
      { code: "3671101005", name: "Mekarsari" },
      { code: "3671101006", name: "Neglasari" },
      { code: "3671101007", name: "Selapajang Jaya" },
    ],
  },
  {
    code: "367111",
    name: "Pinang",
    subDistricts: [
      { code: "3671111001", name: "Cipete" },
      { code: "3671111002", name: "Kunciran" },
      { code: "3671111003", name: "Kunciran Indah" },
      { code: "3671111004", name: "Kunciran Jaya" },
      { code: "3671111005", name: "Nerogtog" },
      { code: "3671111006", name: "Pakojan" },
      { code: "3671111007", name: "Panunggangan" },
      { code: "3671111008", name: "Panunggangan Timur" },
      { code: "3671111009", name: "Panunggangan Utara" },
      { code: "3671111010", name: "Pinang" },
      { code: "3671111011", name: "Sudimara Pinang" },
    ],
  },
  {
    code: "367112",
    name: "Karang Tengah",
    subDistricts: [
      { code: "3671121001", name: "Karang Mulya" },
      { code: "3671121002", name: "Karang Tengah" },
      { code: "3671121003", name: "Karang Timur" },
      { code: "3671121004", name: "Parung Jaya" },
      { code: "3671121005", name: "Pedurenan" },
      { code: "3671121006", name: "Pondok Bahar" },
      { code: "3671121007", name: "Pondok Pucung" },
    ],
  },
  {
    code: "367113",
    name: "Larangan",
    subDistricts: [
      { code: "3671131001", name: "Cipadu" },
      { code: "3671131002", name: "Cipadu Jaya" },
      { code: "3671131003", name: "Gaga" },
      { code: "3671131004", name: "Kreo" },
      { code: "3671131005", name: "Kreo Selatan" },
      { code: "3671131006", name: "Larangan Indah" },
      { code: "3671131007", name: "Larangan Selatan" },
      { code: "3671131008", name: "Larangan Utara" },
    ],
  },
];
