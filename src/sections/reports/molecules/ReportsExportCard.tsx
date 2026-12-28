"use client";

import { AlertCircle, CheckCircle2, Download, FileSpreadsheet, Printer } from "lucide-react";
import { useMemo, useState } from "react";
import { UserRole } from "@/libs/enums";
import type { ComprehensiveReportPayload } from "@/modules/reports/domain/types/ReportExportTypes";
import { useReportsApi } from "@/modules/reports/presentation/hooks/useReportsApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import type { DistrictStatRow } from "@/sections/reports/utils/reportsAnalyticsHelpers";
import Button from "@/shared-ui/components/Button";
import { SelectField } from "@/shared-ui/components/SelectField";

interface ReportsExportCardProps {
  readonly actorRole: DomainUserRole;
  readonly assignedDistrictName?: string | null;
  readonly districtStats: readonly DistrictStatRow[];
  readonly totalMosques: number;
  readonly onPreparePrintReport: (report: ComprehensiveReportPayload) => void;
}

const VERIFICATION_FILTER_OPTIONS = [
  { value: "", label: "Semua Status Verifikasi" },
  { value: "TERVERIFIKASI", label: "Terverifikasi" },
  { value: "DIAJUKAN", label: "Menunggu Verifikasi (Diajukan)" },
  { value: "DALAM_PEMERIKSAAN", label: "Dalam Pemeriksaan" },
  { value: "DIREKOMENDASIKAN", label: "Direkomendasikan" },
  { value: "PERLU_REVISI", label: "Perlu Perbaikan" },
  { value: "DRAFT", label: "Draf" },
  { value: "BELUM_MENGISI", label: "Belum Mengisi" },
  { value: "DITOLAK", label: "Ditolak" },
] as const;

const MOSQUE_TYPE_OPTIONS = [
  { value: "", label: "Semua Jenis (Masjid & Musholla)" },
  { value: "MASJID", label: "Masjid Saja" },
  { value: "MUSHOLLA", label: "Musholla Saja" },
] as const;

export function ReportsExportCard({
  actorRole,
  assignedDistrictName,
  districtStats,
  totalMosques,
  onPreparePrintReport,
}: ReportsExportCardProps) {
  const reportsApi = useReportsApi();
  const isDistrictLocked = actorRole === UserRole.ADMIN_LTMNU && Boolean(assignedDistrictName);
  const [selectedDistrict, setSelectedDistrict] = useState(
    isDistrictLocked ? (assignedDistrictName ?? "") : "",
  );
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedType, setSelectedType] = useState("");
  const [activeAction, setActiveAction] = useState<"excel" | "csv" | "pdf" | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isSuperAdmin = actorRole === UserRole.SUPER_ADMIN;
  const isManager = actorRole === UserRole.PENGURUS_MASJID;

  const districtOptions = useMemo(() => {
    if (isDistrictLocked && assignedDistrictName) {
      return [
        {
          value: assignedDistrictName,
          label: `Kec. ${assignedDistrictName} (Wilayah Tugas)`,
        },
      ];
    }
    return [
      { value: "", label: `Semua Kecamatan (${districtStats.length} wilayah)` },
      ...districtStats.map((d) => ({
        value: d.districtName,
        label: `${d.districtName} (${d.total})`,
      })),
    ];
  }, [assignedDistrictName, districtStats, isDistrictLocked]);

  const includedSections = useMemo(() => {
    if (isManager) {
      return [
        "Ringkasan Profil & Status Masjid",
        "Data Lengkap Masjid",
        "Data Pengurus / Takmir & Amanah NU",
        "Data Inventaris Fasilitas",
        "Data Kegiatan 7 Bidang (29 Indikator)",
      ];
    }
    return [
      isSuperAdmin ? "Ringkasan Eksekutif & Audit" : "Ringkasan Operasional Verifikasi",
      isSuperAdmin ? "Data Lengkap Masjid + Akun Pengurus" : "Data Lengkap Masjid & Musholla",
      "Data Pengurus / Takmir & Amanah NU",
      "Data Inventaris Fasilitas Masjid",
      "Data Kegiatan 7 Bidang (29 Indikator)",
      "Rekapitulasi per Kecamatan",
      "Distribusi Status, Tier & Layanan",
    ];
  }, [isManager, isSuperAdmin]);

  const filterParams = isManager
    ? {}
    : {
        districtName: selectedDistrict || undefined,
        verificationStatus: selectedStatus || undefined,
        mosqueType: selectedType || undefined,
      };

  const handleDownload = async (format: "excel" | "csv") => {
    setErrorMessage(null);
    setActiveAction(format);
    try {
      const result = await reportsApi.downloadReport({ ...filterParams, type: "complete" }, format);
      if (!result.ok) {
        setErrorMessage(result.message);
      }
    } finally {
      setActiveAction(null);
    }
  };

  const handlePrintOfficialPdf = async () => {
    setErrorMessage(null);
    setActiveAction("pdf");
    try {
      const result = await reportsApi.getPrintableReport(filterParams);
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal menyiapkan dokumen cetak PDF resmi.");
        return;
      }

      onPreparePrintReport(result.data);
      requestAnimationFrame(() => {
        setTimeout(() => {
          window.print();
        }, 120);
      });
    } finally {
      setActiveAction(null);
    }
  };

  const roleBadgeLabel = isSuperAdmin
    ? "Edisi Super Admin (Eksekutif & Audit Penuh)"
    : isManager
      ? "Edisi Pengurus Masjid (Khusus Masjid Sendiri)"
      : "Edisi Admin LTMNU (Operasional & Verifikasi)";

  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs print:hidden">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-bold text-[#172b24]">
              Unduh Laporan Resmi Terpadu (Satu Dokumen)
            </h2>
            <span className="inline-flex items-center rounded-full bg-[#eaf5ef] px-2.5 py-0.5 text-[11px] font-semibold text-[#16734f]">
              {roleBadgeLabel}
            </span>
          </div>
          <p className="text-xs text-[#64748b]">
            Seluruh data masjid ({totalMosques} data), pengurus takmir, inventaris fasilitas,
            kegiatan 7 bidang, dan rekapitulasi digabung dalam{" "}
            <strong className="text-[#172b24]">
              satu dokumen resmi berkop LTMNU Kota Tangerang
            </strong>{" "}
            sesuai hak akses peran Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="filled"
            color="primary"
            size="sm"
            loading={activeAction === "excel"}
            disabled={activeAction !== null && activeAction !== "excel"}
            onClick={() => void handleDownload("excel")}
            leftIcon={<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />}
            className="min-h-10 rounded-xl px-4 text-xs font-semibold"
          >
            Unduh Excel Resmi (.xls)
          </Button>

          <Button
            type="button"
            variant="outline"
            color="primary"
            size="sm"
            loading={activeAction === "csv"}
            disabled={activeAction !== null && activeAction !== "csv"}
            onClick={() => void handleDownload("csv")}
            leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            className="min-h-10 rounded-xl px-4 text-xs font-semibold"
          >
            Unduh CSV Terpadu (.csv)
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={activeAction === "pdf"}
            disabled={activeAction !== null && activeAction !== "pdf"}
            onClick={() => void handlePrintOfficialPdf()}
            leftIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
            className="min-h-10 rounded-xl border border-[#e2e8f0] bg-white px-4 text-xs font-semibold text-[#172b24] hover:bg-[#f4f7f5]"
          >
            Cetak / Ekspor PDF Resmi
          </Button>
        </div>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#b91c1c]"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errorMessage}</span>
        </div>
      ) : null}

      {!isManager ? (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3.5 sm:grid-cols-3">
          <SelectField
            label="Filter Kecamatan"
            value={isDistrictLocked ? (assignedDistrictName ?? "") : selectedDistrict}
            disabled={isDistrictLocked}
            onChange={(e) => {
              if (!isDistrictLocked) setSelectedDistrict(e.target.value);
            }}
            options={districtOptions}
          />
          <SelectField
            label="Filter Status Verifikasi"
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            options={[...VERIFICATION_FILTER_OPTIONS]}
          />
          <SelectField
            label="Filter Jenis Tempat Ibadah"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            options={[...MOSQUE_TYPE_OPTIONS]}
          />
        </div>
      ) : null}

      <div className="mt-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc]/70 p-3.5">
        <p className="text-[11px] font-bold tracking-wide text-[#064d36] uppercase">
          Cakupan Isi dalam Satu Dokumen ({includedSections.length} Bagian / Sheet):
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {includedSections.map((label) => (
            <span
              key={label}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#e2e8f0] bg-white px-2.5 py-1 text-[11px] font-medium text-[#334155]"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#16734f]" aria-hidden="true" />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
