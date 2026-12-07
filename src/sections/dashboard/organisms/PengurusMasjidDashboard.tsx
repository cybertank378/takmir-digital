"use client";

import {
  Building2,
  CalendarRange,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Globe,
  Layers,
  MapPin,
  QrCode,
  Send,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { Button } from "@/shared-ui/components/Button";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";

interface PengurusMasjidDashboardProps {
  readonly dashboard: PengurusDashboardDTO;
}

function formatVerificationStatus(status: string): string {
  const labels: Record<string, string> = {
    BELUM_MENGISI: "Belum Mengisi",
    DRAFT: "Draf",
    DIAJUKAN: "Diajukan",
    DALAM_PEMERIKSAAN: "Dalam Pemeriksaan",
    PERLU_REVISI: "Perlu Revisi",
    DIREKOMENDASIKAN: "Direkomendasikan LTMNU",
    TERVERIFIKASI: "Terverifikasi",
    DITOLAK: "Ditolak",
    NONAKTIF: "Nonaktif",
  };
  return labels[status] ?? status;
}

export function PengurusMasjidDashboard({ dashboard }: PengurusMasjidDashboardProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const canSubmit = ["BELUM_MENGISI", "DRAFT", "PERLU_REVISI", "DITOLAK"].includes(
    dashboard.verificationStatus,
  );

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await mosquesApi.submitForVerification(dashboard.mosqueId);
      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengajukan verifikasi.",
        });
      } else {
        setFeedback({
          ok: true,
          text: result.data.message ?? "Berhasil diajukan untuk verifikasi.",
        });
        router.refresh();
      }
      setIsConfirmOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestPublication = async () => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await mosquesApi.requestPublication(dashboard.mosqueId);
      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengajukan izin publikasi.",
        });
      } else {
        setFeedback({
          ok: true,
          text: result.data.message,
        });
        router.refresh();
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const canRequestPublication =
    dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI &&
    (dashboard.publicationStatus === PublicationStatus.BELUM_DIAJUKAN ||
      dashboard.publicationStatus === PublicationStatus.DITOLAK);

  const isWaitingPublication =
    dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI &&
    dashboard.publicationStatus === PublicationStatus.MENUNGGU_PERSETUJUAN;

  const isPublishedWithQr =
    dashboard.verificationStatus === VerificationStatus.TERVERIFIKASI &&
    dashboard.publicationStatus === PublicationStatus.DISETUJUI;

  const pct = Math.max(0, Math.min(100, dashboard.completionPercentage));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  const filledSteps = Math.round((pct / 100) * 5);

  const step1Done = dashboard.completionPercentage >= 50;
  const step2Done = !["BELUM_MENGISI", "DRAFT", "PERLU_REVISI", "DITOLAK"].includes(
    dashboard.verificationStatus,
  );
  const step3Done =
    dashboard.verificationStatus === "DIREKOMENDASIKAN" ||
    dashboard.verificationStatus === "TERVERIFIKASI";
  const step4Done = dashboard.verificationStatus === "TERVERIFIKASI";

  const trackingSteps = [
    {
      label: "Pengisian Data",
      sub: step1Done ? "Data dasar terisi" : "Menunggu data",
      done: step1Done,
      active: !step1Done,
    },
    {
      label: "Pengajuan",
      sub: step2Done ? "Sudah diajukan" : "Menunggu pengajuan",
      done: step2Done,
      active: step1Done && !step2Done,
    },
    {
      label: "Verifikasi LTMNU",
      sub: step3Done ? "Direkomendasikan" : "Menunggu LTMNU",
      done: step3Done,
      active: step2Done && !step3Done,
    },
    {
      label: "Terverifikasi",
      sub: step4Done ? "Selesai" : "Menunggu persetujuan",
      done: step4Done,
      active: step3Done && !step4Done,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172b24] sm:text-[28px]">
          Dashboard Pengurus Masjid
        </h1>
        <p className="mt-1 text-sm text-[#64748b]">
          Kelola data profil, pengurus, fasilitas, dan dokumen masjid Anda di TakmirDigital.
        </p>
      </div>

      {feedback ? (
        <div
          role="alert"
          className={`rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* Row 1: Mosque Identity Hero Card */}
      <section className="rounded-2xl border border-[#dce6e7] bg-white p-5 shadow-xs">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <div className="grid h-24 w-24 shrink-0 place-items-center rounded-2xl bg-[#e4f8eb] text-[#064d36]">
              <Building2 className="h-10 w-10" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              <h2 className="truncate text-xl font-bold text-[#0c1717]">{dashboard.mosqueName}</h2>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#dff7e8] px-3 py-1 text-xs font-bold text-[#173d32]">
                  ID Masjid: {dashboard.ltmnuCode || "-"}
                </span>
                <span className="rounded-full bg-[#eaf0f7] px-3 py-1 text-xs font-bold text-[#253b52]">
                  SIMAS ID: {dashboard.simasNumber || "-"}
                </span>
              </div>
              <p className="flex items-center gap-1.5 text-xs text-[#193b38]">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#078447]" aria-hidden="true" />
                <span>
                  Kel. {dashboard.subDistrictName}, Kec. {dashboard.districtName}, Kota Tangerang
                </span>
              </p>
              <p className="text-xs text-[#193b38]">
                Alamat: {dashboard.fullAddress || "Alamat belum diisi"}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center gap-2.5 lg:w-80 lg:border-l lg:border-[#d7e0e1] lg:pl-5">
            <div className="rounded-xl bg-[#fff7dc] px-3.5 py-2 text-xs font-semibold text-[#3e3210]">
              Jenis: {dashboard.type === "MUSHOLLA" ? "Musholla" : "Masjid"}
            </div>
            <div className="rounded-xl bg-[#dff7e8] px-3.5 py-2 text-xs font-semibold text-[#173b27]">
              Status: {formatVerificationStatus(dashboard.verificationStatus)}
            </div>
            {canRequestPublication ? (
              <Button
                type="button"
                size="md"
                isLoading={isSubmitting}
                onClick={() => void handleRequestPublication()}
                leftIcon={<Globe className="h-3.5 w-3.5" strokeWidth={1.75} />}
              >
                Ajukan Izin Publikasi
              </Button>
            ) : null}
            {isWaitingPublication ? (
              <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3.5 py-2 text-xs font-semibold text-[#92400e]">
                Publikasi: Menunggu Persetujuan Super Admin
              </div>
            ) : null}
            {isPublishedWithQr ? (
              <Link
                href="/dashboard/qr-card"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#064d36] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16734f]"
              >
                <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>QR &amp; Sticker Diterbitkan · Cetak</span>
              </Link>
            ) : null}
          </div>
        </div>
      </section>

      {/* Row 2: Progress & 4-Stat Summary Row */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#dce6e7] bg-gradient-to-br from-[#f4f8f6] to-white p-5 shadow-xs lg:col-span-5">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0">
              <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64" aria-hidden="true">
                <circle cx="32" cy="32" r={radius} fill="none" stroke="#dce4e2" strokeWidth="6" />
                <circle
                  cx="32"
                  cy="32"
                  r={radius}
                  fill="none"
                  stroke="#0b984d"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span className="tabular-nums absolute inset-0 grid place-items-center text-sm font-bold text-[#112d29]">
                {pct}%
              </span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#172b24]">Kelengkapan Data</h3>
              <p className="mt-0.5 text-xs text-[#31514d]">
                {filledSteps} dari 5 data dasar terisi
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/profile"
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl border border-[#078447] bg-white px-3.5 text-xs font-bold text-[#087642] transition-colors hover:bg-[#e4f8eb]"
          >
            <span>Lengkapi Data</span>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm lg:col-span-7">
          <div className="grid grid-cols-2 divide-y divide-[#e2e8f0] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            <div className="flex items-start gap-2.5 p-2 sm:px-3 sm:py-1">
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16734f]" strokeWidth={1.75} />
              <div>
                <p className="text-xs text-[#64748b]">Profil Masjid</p>
                <p className="tabular-nums mt-0.5 text-sm font-bold text-[#172b24]">
                  {dashboard.counts.profileCompletion > 0
                    ? `${dashboard.counts.profileCompletion}%`
                    : "Belum tersedia"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2 sm:px-3 sm:py-1">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-[#16734f]" strokeWidth={1.75} />
              <div>
                <p className="text-xs text-[#64748b]">Pengurus</p>
                <p className="tabular-nums mt-0.5 text-sm font-bold text-[#172b24]">
                  {dashboard.counts.takmirCount > 0
                    ? `${dashboard.counts.takmirCount} orang`
                    : "Belum tersedia"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2 sm:px-3 sm:py-1">
              <Layers className="mt-0.5 h-4 w-4 shrink-0 text-[#16734f]" strokeWidth={1.75} />
              <div>
                <p className="text-xs text-[#64748b]">Fasilitas</p>
                <p className="tabular-nums mt-0.5 text-sm font-bold text-[#172b24]">
                  {dashboard.counts.facilityCount > 0
                    ? `${dashboard.counts.facilityCount} tersedia`
                    : "Belum tersedia"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-2 sm:px-3 sm:py-1">
              <CalendarRange
                className="mt-0.5 h-4 w-4 shrink-0 text-[#16734f]"
                strokeWidth={1.75}
              />
              <div>
                <p className="text-xs text-[#64748b]">Kegiatan</p>
                <p className="tabular-nums mt-0.5 text-sm font-bold text-[#172b24]">
                  {dashboard.counts.activityAnsweredCount > 0
                    ? `${dashboard.counts.activityAnsweredCount}/28`
                    : "Belum tersedia"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Row 3: Kelola Data Masjid */}
      <section>
        <h2 className="mb-3 text-base font-bold text-[#172b24]">Kelola Data Masjid</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              href: "/dashboard/profile",
              title: "Profil Masjid",
              desc: "Identitas dan informasi masjid",
              icon: Building2,
            },
            {
              href: "/dashboard/takmirs",
              title: "Data Pengurus",
              desc: "Susunan takmir dan pengurus",
              icon: Users,
            },
            {
              href: "/dashboard/facilities",
              title: "Data Fasilitas",
              desc: "Inventaris fasilitas masjid",
              icon: Layers,
            },
            {
              href: "/dashboard/activities",
              title: "Data Kegiatan",
              desc: "Pendataan kegiatan dan aktivitas masjid",
              icon: CalendarRange,
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.href}
                href={card.href}
                className="flex min-h-[88px] items-start gap-3.5 rounded-2xl border border-[#dce6e7] bg-white p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#0bb65d] hover:shadow-md"
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e4f8eb] text-[#078447]">
                  <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#172b24]">{card.title}</span>
                  <span className="mt-0.5 block text-xs text-[#64748b]">{card.desc}</span>
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Row 4: Status Pendataan & Aktivitas Terakhir */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Status Pendataan */}
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <h3 className="flex items-center gap-2 text-sm font-bold text-[#172b24]">
              <CheckCircle2 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
              <span>Status Pendataan</span>
            </h3>

            {canSubmit ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsConfirmOpen(true)}
                leftIcon={<Send className="h-3.5 w-3.5" strokeWidth={1.75} />}
              >
                Ajukan Verifikasi
              </Button>
            ) : null}
          </div>

          <div className="relative grid grid-cols-4 gap-2 pt-2">
            <div
              className="absolute top-[22px] right-[12%] left-[12%] h-0.5 bg-[#e2e8f0]"
              aria-hidden="true"
            />
            {trackingSteps.map((step) => (
              <div
                key={step.label}
                className="relative z-10 flex flex-col items-center text-center"
              >
                {step.done ? (
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#16734f] text-white shadow-sm">
                    <Check className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                  </span>
                ) : step.active ? (
                  <span className="grid h-7 w-7 place-items-center rounded-full border-4 border-[#16734f] bg-white" />
                ) : (
                  <span className="grid h-7 w-7 place-items-center rounded-full border-2 border-[#cbd5e1] bg-white" />
                )}
                <span
                  className={`mt-2 text-xs font-bold ${
                    step.done || step.active ? "text-[#172b24]" : "text-[#64748b]"
                  }`}
                >
                  {step.label}
                </span>
                <span
                  className={`mt-0.5 text-[11px] ${
                    step.active ? "font-semibold text-[#16734f]" : "text-[#64748b]"
                  }`}
                >
                  ({step.sub})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Aktivitas Terakhir */}
        <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm">
          <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-[#172b24]">
            <Clock className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
            <span>Aktivitas Terakhir</span>
          </h3>

          {dashboard.recentActivities.length === 0 ? (
            <p className="text-sm text-[#64748b]">
              Belum ada riwayat aktivitas terbaru. Mulai dengan melengkapi Profil Masjid.
            </p>
          ) : (
            <ul className="divide-y divide-[#e2e8f0] text-sm">
              {dashboard.recentActivities.map((act) => (
                <li key={act.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="font-medium text-[#172b24]">{act.action}</span>
                  <span className="tabular-nums shrink-0 text-xs text-[#64748b]">
                    {new Date(act.createdAt).toLocaleString("id-ID")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <ModalDialog
        isOpen={isConfirmOpen}
        title="Konfirmasi Pengajuan Verifikasi"
        onClose={() => setIsConfirmOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setIsConfirmOpen(false)}>
              Batal
            </Button>
            <Button isLoading={isSubmitting} onClick={handleConfirmSubmit}>
              Ya, Ajukan Verifikasi
            </Button>
          </>
        }
      >
        <p>
          Apakah Anda yakin ingin mengajukan verifikasi untuk{" "}
          <strong>{dashboard.mosqueName}</strong> kepada Admin LTMNU Kota Tangerang?
        </p>
      </ModalDialog>
    </div>
  );
}
