"use client";

import type { ComprehensiveReportPayload } from "@/modules/reports/domain/types/ReportExportTypes";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
} from "@/shared-ui/components/Table";

interface ReportsPrintableDocumentProps {
  readonly report: ComprehensiveReportPayload | null;
}

const TH_BASE = "border border-[#064d36] px-1.5 py-1.5 font-semibold";
const TD_BASE = "border border-[#cbd5e1] px-1.5 py-1";

export function ReportsPrintableDocument({ report }: ReportsPrintableDocumentProps) {
  if (!report) {
    return null;
  }

  const { executive } = report;

  return (
    <article className="hidden bg-white text-[#172b24] print:block">
      <header className="border-b-4 border-double border-[#064d36] pb-4 text-center">
        <p className="text-[11px] font-bold tracking-[0.12em] text-[#16734f] uppercase">
          Pengurus Cabang Nahdlatul Ulama Kota Tangerang
        </p>
        <h1 className="mt-0.5 text-lg font-extrabold tracking-wide text-[#064d36] uppercase">
          Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang
        </h1>
        <p className="mt-0.5 text-[10px] text-[#475569]">
          Sistem Informasi Manajemen &amp; Pendataan Masjid / Musholla Berkarakter ASWAJA —
          TakmirDigital
        </p>

        <div className="mt-3 border-t border-[#cbd5e1] pt-2.5 text-left">
          <div className="flex flex-wrap items-start justify-between gap-3 text-[10px]">
            <div>
              <p className="text-xs font-extrabold text-[#064d36] uppercase">
                {report.reportTitle}
              </p>
              <p className="mt-0.5 text-[#475569]">{report.reportSubtitle}</p>
              <p className="mt-0.5 text-[#475569]">
                Nomor Dokumen: <strong className="text-[#172b24]">{report.documentNumber}</strong> ·
                Cakupan: <strong className="text-[#172b24]">{report.filterSummary}</strong>
              </p>
            </div>
            <div className="text-right text-[#475569]">
              <p>
                Tanggal Cetak:{" "}
                <strong className="text-[#172b24]">{report.generatedAtDisplay}</strong>
              </p>
              <p>
                Penyusun:{" "}
                <strong className="text-[#172b24]">
                  {report.generatedByName} ({report.generatedByRole})
                </strong>
              </p>
            </div>
          </div>
        </div>
      </header>

      <section className="mt-5">
        <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
          Bab I. Ringkasan Eksekutif &amp; Statistik Utama
        </h2>
        <div className="mt-2.5 grid grid-cols-4 gap-2">
          <div className="rounded-lg border border-[#cbd5e1] p-2.5">
            <p className="text-[9.5px] font-semibold text-[#64748b] uppercase">Total Terdaftar</p>
            <p className="mt-1 text-base font-extrabold text-[#064d36]">{executive.totalMosques}</p>
            <p className="text-[9.5px] text-[#475569]">
              {executive.masjidCount} Masjid · {executive.mushollaCount} Musholla
            </p>
          </div>
          <div className="rounded-lg border border-[#cbd5e1] p-2.5">
            <p className="text-[9.5px] font-semibold text-[#64748b] uppercase">Terverifikasi</p>
            <p className="mt-1 text-base font-extrabold text-[#16734f]">
              {executive.verifiedCount} ({executive.verifiedPct}%)
            </p>
            <p className="text-[9.5px] text-[#475569]">
              Publikasi: {executive.publishedCount} ({executive.publishedPct}%)
            </p>
          </div>
          <div className="rounded-lg border border-[#cbd5e1] p-2.5">
            <p className="text-[9.5px] font-semibold text-[#64748b] uppercase">
              SDM &amp; Inventaris
            </p>
            <p className="mt-1 text-base font-extrabold text-[#0f766e]">
              {executive.totalActiveTakmirs} Takmir
            </p>
            <p className="text-[9.5px] text-[#475569]">
              {executive.totalFacilities} Fasilitas ({executive.totalFacilityUnits} unit)
            </p>
          </div>
          <div className="rounded-lg border border-[#cbd5e1] p-2.5">
            <p className="text-[9.5px] font-semibold text-[#64748b] uppercase">
              Kegiatan &amp; Tier
            </p>
            <p className="mt-1 text-base font-extrabold text-[#172b24]">
              {executive.totalActivitiesActive}/{executive.totalActivitiesAnswered} Aktif
            </p>
            <p className="text-[9.5px] text-[#475569]">
              T1: {executive.tier1Count} · T2: {executive.tier2Count} · T3: {executive.tier3Count}
            </p>
          </div>
        </div>
      </section>

      {report.includeRegionalRecap ? (
        <section className="mt-5 break-inside-avoid">
          <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
            Bab II. Rekapitulasi Data per Kecamatan ({report.districts.length} Kecamatan)
          </h2>
          <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9.5px]">
            <TableHead>
              <TableRow className="bg-[#16734f] text-white">
                <TableHeaderCell className={`${TH_BASE} text-left`}>No</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-left`}>Kecamatan</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Total</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Masjid/Mush.</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Verif/Pub</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>T1/T2/T3</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Takmir</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Fasilitas</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Kegiatan Ya</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} text-right`}>Profil</TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {report.districts.map((d, idx) => (
                <TableRow key={d.districtCode} className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}>
                  <TableCell className={TD_BASE}>{idx + 1}</TableCell>
                  <TableCell className={`${TD_BASE} font-medium`}>{d.districtName}</TableCell>
                  <TableCell className={`${TD_BASE} text-right font-semibold`}>{d.total}</TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>
                    {d.masjidCount} / {d.mushollaCount}
                  </TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>
                    {d.verifiedCount} / {d.publishedCount}
                  </TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>
                    {d.tier1Count}/{d.tier2Count}/{d.tier3Count}
                  </TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>{d.activeTakmirCount}</TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>{d.facilityCount}</TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>{d.activityYesCount}</TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>{d.avgCompletionPct}%</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      ) : null}

      {report.includeRegionalRecap ? (
        <section className="mt-5 break-inside-avoid">
          <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
            Bab III. Distribusi Status Verifikasi, Publikasi, Tier &amp; Layanan
          </h2>
          <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9.5px]">
            <TableHead>
              <TableRow className="bg-[#16734f] text-white">
                <TableHeaderCell className={`${TH_BASE} px-2 text-left`}>Kategori</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} px-2 text-left`}>
                  Status / Klasifikasi
                </TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} px-2 text-right`}>Jumlah</TableHeaderCell>
                <TableHeaderCell className={`${TH_BASE} px-2 text-right`}>
                  Persentase
                </TableHeaderCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {report.statusBreakdown.map((item, idx) => (
                <TableRow
                  key={`${item.category}-${item.statusLabel}`}
                  className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}
                >
                  <TableCell className={`${TD_BASE} px-2 font-medium`}>{item.category}</TableCell>
                  <TableCell className={`${TD_BASE} px-2`}>{item.statusLabel}</TableCell>
                  <TableCell className={`${TD_BASE} px-2 text-right font-semibold`}>
                    {item.count}
                  </TableCell>
                  <TableCell className={`${TD_BASE} px-2 text-right`}>{item.percentage}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </section>
      ) : null}

      <section className="mt-6 break-before-page">
        <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
          {report.includeRegionalRecap ? "Bab IV" : "Bab II"}. Data Lengkap Masjid &amp; Musholla (
          {report.mosques.length} Data)
        </h2>
        <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9px]">
          <TableHead>
            <TableRow className="bg-[#16734f] text-white">
              <TableHeaderCell className={`${TH_BASE} text-left`}>No</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Kode &amp; Tier LTMNU
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Identitas Masjid</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Wilayah &amp; Alamat
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Aset &amp; Ke-NU-an
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Pengurus &amp; Kontak
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Status &amp; Progres
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {report.mosques.map((m, idx) => (
              <TableRow key={m.id} className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}>
                <TableCell className={`${TD_BASE} align-top`}>{idx + 1}</TableCell>
                <TableCell className={`${TD_BASE} align-top font-mono text-[8.5px]`}>
                  <div>{m.ltmnuCode}</div>
                  <div className="font-sans text-[#16734f]">{m.tierLabel}</div>
                  {m.simasNumber !== "-" ? (
                    <div className="font-sans text-[#475569]">SIMAS: {m.simasNumber}</div>
                  ) : null}
                </TableCell>
                <TableCell className={`${TD_BASE} align-top`}>
                  <div className="font-semibold">{m.name}</div>
                  <div className="text-[#475569]">
                    {m.typeLabel} · Berdiri: {m.foundedYear ?? "-"}
                  </div>
                  <div className="text-[#475569]">Tipologi: {m.typology}</div>
                </TableCell>
                <TableCell className={`${TD_BASE} align-top`}>
                  <div className="font-medium">
                    Kel. {m.subDistrictName}, Kec. {m.districtName}
                  </div>
                  <div className="text-[#475569]">{m.fullAddress}</div>
                </TableCell>
                <TableCell className={`${TD_BASE} align-top`}>
                  <div>
                    Tanah: {m.landStatus} ({m.landAreaSqm ?? "-"} m²)
                  </div>
                  <div className="text-[#475569]">Ke-NU-an: {m.keNuanIdentity}</div>
                  <div className="text-[#475569]">Kapasitas: {m.capacity ?? "-"} jamaah</div>
                </TableCell>
                <TableCell className={`${TD_BASE} align-top`}>
                  <div className="font-medium">{m.chairmanName}</div>
                  <div className="text-[#475569]">{m.chairmanPhone}</div>
                  {report.includeAccountColumns && m.managerAccountEmail !== "-" ? (
                    <div className="text-[#475569]">Akun: {m.managerAccountEmail}</div>
                  ) : null}
                  <div className="text-[#475569]">
                    Takmir: {m.activeTakmirCount} · Fas: {m.facilityCount} · Keg:{" "}
                    {m.activityYesCount}/{m.activityAnsweredCount}
                  </div>
                </TableCell>
                <TableCell className={`${TD_BASE} align-top`}>
                  <div className="font-semibold">{m.verificationStatusLabel}</div>
                  <div className="text-[#475569]">{m.publicationStatusLabel}</div>
                  <div className="text-[#16734f]">Profil: {m.completionPercentage}%</div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>

      <section className="mt-6 break-before-page">
        <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
          {report.includeRegionalRecap ? "Bab V" : "Bab III"}. Data Pengurus / Takmir Masjid (
          {report.takmirs.length} Orang)
        </h2>
        <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9px]">
          <TableHead>
            <TableRow className="bg-[#16734f] text-white">
              <TableHeaderCell className={`${TH_BASE} text-left`}>No</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Masjid &amp; Kecamatan
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Nama &amp; Biodata
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Jabatan &amp; Bidang
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Pendidikan &amp; Pesantren
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Amanah NU &amp; Kontak
              </TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {report.takmirs.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="border border-[#cbd5e1] px-2 py-3 text-center text-[#64748b]"
                >
                  Belum ada data pengurus / takmir tercatat pada cakupan filter ini.
                </TableCell>
              </TableRow>
            ) : (
              report.takmirs.map((t, idx) => (
                <TableRow
                  key={`${t.mosqueLtmnuCode}-${t.fullName}-${t.phone}`}
                  className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}
                >
                  <TableCell className={`${TD_BASE} align-top`}>{idx + 1}</TableCell>
                  <TableCell className={`${TD_BASE} align-top`}>
                    <div className="font-semibold">{t.mosqueName}</div>
                    <div className="text-[#475569]">{t.districtName}</div>
                  </TableCell>
                  <TableCell className={`${TD_BASE} align-top`}>
                    <div className="font-semibold">{t.fullName}</div>
                    <div className="text-[#475569]">
                      {t.gender} · {t.birthInfo}
                    </div>
                  </TableCell>
                  <TableCell className={`${TD_BASE} align-top`}>
                    <div className="font-medium">{t.primaryRole}</div>
                    <div className="text-[#475569]">
                      Bidang: {t.bidang} ({t.servicePeriod})
                    </div>
                  </TableCell>
                  <TableCell className={`${TD_BASE} align-top`}>
                    <div>{t.lastEducation}</div>
                    <div className="text-[#475569]">
                      Pesantren: {t.pesantrenEducation}
                      {t.pesantrenName !== "-" ? ` (${t.pesantrenName})` : ""}
                    </div>
                  </TableCell>
                  <TableCell className={`${TD_BASE} align-top`}>
                    <div>{t.phone}</div>
                    <div className="text-[#475569]">{t.nuAmanahSummary}</div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      <section className="mt-6 break-before-page">
        <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
          {report.includeRegionalRecap ? "Bab VI" : "Bab IV"}. Data Inventaris Fasilitas Masjid (
          {report.facilities.length} Item)
        </h2>
        <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9px]">
          <TableHead>
            <TableRow className="bg-[#16734f] text-white">
              <TableHeaderCell className={`${TH_BASE} text-left`}>No</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Masjid / Musholla
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Kategori</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Nama Fasilitas</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-right`}>Jumlah</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Kondisi</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Catatan</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {report.facilities.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="border border-[#cbd5e1] px-2 py-3 text-center text-[#64748b]"
                >
                  Belum ada data fasilitas tercatat pada cakupan filter ini.
                </TableCell>
              </TableRow>
            ) : (
              report.facilities.map((f, idx) => (
                <TableRow
                  key={`${f.mosqueLtmnuCode}-${f.category}-${f.name}-${f.unit}`}
                  className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}
                >
                  <TableCell className={TD_BASE}>{idx + 1}</TableCell>
                  <TableCell className={TD_BASE}>
                    <div className="font-semibold">{f.mosqueName}</div>
                    <div className="text-[#475569]">{f.districtName}</div>
                  </TableCell>
                  <TableCell className={TD_BASE}>{f.category}</TableCell>
                  <TableCell className={`${TD_BASE} font-medium`}>{f.name}</TableCell>
                  <TableCell className={`${TD_BASE} text-right`}>
                    {f.qty} {f.unit}
                  </TableCell>
                  <TableCell className={TD_BASE}>{f.condition}</TableCell>
                  <TableCell className={`${TD_BASE} text-[#475569]`}>{f.notes}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      <section className="mt-6 break-before-page">
        <h2 className="border-l-4 border-[#16734f] pl-2.5 text-xs font-extrabold text-[#064d36] uppercase">
          {report.includeRegionalRecap ? "Bab VII" : "Bab V"}. Data Kegiatan &amp; Asesmen 7 Bidang
          Masjid ({report.activities.length} Indikator)
        </h2>
        <Table variant="plain" wrapperClassName="mt-2 overflow-visible" className="text-[9px]">
          <TableHead>
            <TableRow className="bg-[#16734f] text-white">
              <TableHeaderCell className={`${TH_BASE} text-left`}>No</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Masjid / Musholla
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Bidang</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>Kode</TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-left`}>
                Uraian Kegiatan / Indikator
              </TableHeaderCell>
              <TableHeaderCell className={`${TH_BASE} text-center`}>Status</TableHeaderCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {report.activities.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="border border-[#cbd5e1] px-2 py-3 text-center text-[#64748b]"
                >
                  Belum ada data kegiatan / asesmen tercatat pada cakupan filter ini.
                </TableCell>
              </TableRow>
            ) : (
              report.activities.map((a, idx) => (
                <TableRow
                  key={`${a.mosqueLtmnuCode}-${a.sectionCode}-${a.questionCode}`}
                  className={idx % 2 === 1 ? "bg-[#f8fafc]" : ""}
                >
                  <TableCell className={TD_BASE}>{idx + 1}</TableCell>
                  <TableCell className={TD_BASE}>
                    <div className="font-semibold">{a.mosqueName}</div>
                    <div className="text-[#475569]">{a.districtName}</div>
                  </TableCell>
                  <TableCell className={TD_BASE}>{a.sectionTitle}</TableCell>
                  <TableCell className={`${TD_BASE} font-mono font-semibold`}>
                    {a.questionCode}
                  </TableCell>
                  <TableCell className={TD_BASE}>{a.questionLabel}</TableCell>
                  <TableCell className={`${TD_BASE} text-center font-semibold`}>
                    {a.answerLabel}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </section>

      <footer className="mt-8 grid grid-cols-2 gap-8 break-inside-avoid pt-4 text-center text-xs">
        <div>
          <p>Mengetahui,</p>
          <p className="mt-0.5 font-bold text-[#064d36]">{report.signerLeftTitle}</p>
          <div className="h-16" />
          <p className="mx-auto w-56 border-t border-[#94a3b8] pt-1 font-semibold">
            ( .......................................... )
          </p>
        </div>
        <div>
          <p>Kota Tangerang, {report.generatedAtDisplay.split(",")[0]}</p>
          <p className="mt-0.5 font-bold text-[#064d36]">{report.signerRightTitle}</p>
          <div className="h-16" />
          <p className="mx-auto w-56 border-t border-[#94a3b8] pt-1 font-bold">
            {report.generatedByName}
          </p>
          <p className="text-[11px] text-[#475569]">{report.generatedByRole}</p>
        </div>
      </footer>
    </article>
  );
}
