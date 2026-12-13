"use client";

import { CalendarRange, ChevronRight, Clock, Globe, Layers, MapPin } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole } from "@/libs/enums";
import type { PengurusDashboardDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import type { ComprehensiveReportPayload } from "@/modules/reports/domain/types/ReportExportTypes";
import { DashboardTrackingCard } from "@/sections/dashboard/molecules/DashboardTrackingCard";
import {
  buildDashboardTrackingSteps,
  canRequestPublication,
  canSubmitVerification,
  formatActivityActionLabel,
  formatVerificationStatus,
  isWaitingPublicationApproval,
} from "@/sections/dashboard/utils/pengurusDashboardHelpers";
import { LtmnuTierBadge } from "@/sections/mosques/atoms/LtmnuTierBadge";
import { ReportsExportCard } from "@/sections/reports/molecules/ReportsExportCard";
import { ReportsPrintableDocument } from "@/sections/reports/molecules/ReportsPrintableDocument";
import { Button } from "@/shared-ui/components/Button";
import { FasilitasIcon, MasjidIcon, PengurusIcon } from "@/shared-ui/components/Icons";
import { Modal } from "@/shared-ui/components/Modal";

interface PengurusMasjidDashboardProps {
  readonly dashboard: PengurusDashboardDTO;
}

const QUICK_LINKS = [
  {
    href: APP_ROUTES.DASHBOARD_PROFILE,
    title: "Profil Masjid",
    desc: "Identitas dan informasi masjid",
    icon: MasjidIcon,
  },
  {
    href: APP_ROUTES.DASHBOARD_TAKMIRS,
    title: "Data Takmir",
    desc: "Susunan takmir dan pengurus",
    icon: PengurusIcon,
  },
  {
    href: APP_ROUTES.DASHBOARD_FACILITIES,
    title: "Data Fasilitas",
    desc: "Inventaris fasilitas masjid",
    icon: FasilitasIcon,
  },
  {
    href: APP_ROUTES.DASHBOARD_ACTIVITIES,
    title: "Data Kegiatan",
    desc: "Pendataan kegiatan dan aktivitas masjid",
    icon: CalendarRange,
  },
] as const;

export function PengurusMasjidDashboard({ dashboard }: PengurusMasjidDashboardProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [printReport, setPrintReport] = useState<ComprehensiveReportPayload | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const runAction = async (
    action: () => Promise<{
      readonly ok: boolean;
      readonly message?: string;
      readonly data?: { readonly message?: string };
    }>,
    fallbackError: string,
    closeModal = false,
  ) => {
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const result = await action();
      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? fallbackError });
      } else {
        setFeedback({
          ok: true,
          text: result.data?.message ?? "Perubahan berhasil disimpan.",
        });
        router.refresh();
      }
      if (closeModal) setIsConfirmOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const pct = Math.max(0, Math.min(100, dashboard.completionPercentage));
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;
  const filledSteps = Math.round((pct / 100) * 5);
  const trackingSteps = buildDashboardTrackingSteps(dashboard);

  const summaryStats = [
    {
      label: "Profil Masjid",
      value:
        dashboard.counts.profileCompletion > 0
          ? `${dashboard.counts.profileCompletion}%`
          : "Belum tersedia",
      icon: MasjidIcon,
    },
    {
      label: "Pengurus",
      value:
        dashboard.counts.takmirCount > 0
          ? `${dashboard.counts.takmirCount} orang`
          : "Belum tersedia",
      icon: PengurusIcon,
    },
    {
      label: "Fasilitas",
      value:
        dashboard.counts.facilityCount > 0
          ? `${dashboard.counts.facilityCount} tersedia`
          : "Belum tersedia",
      icon: Layers,
    },
    {
      label: "Kegiatan",
      value:
        dashboard.counts.activityAnsweredCount > 0
          ? `${dashboard.counts.activityAnsweredCount}/28`
          : "Belum tersedia",
      icon: CalendarRange,
    },
  ] as const;

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  return (
    <>
      <div className="flex flex-col gap-6 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24] sm:text-[28px]">
            Dashboard Masjid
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

        <section className="rounded-2xl border border-[#dce6e7] bg-white p-5 shadow-xs">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[#dce6e7] bg-[#e4f8eb] text-[#064d36]">
                {dashboard.avatarUrl && !avatarFailed ? (
                  <Image
                    src={dashboard.avatarUrl}
                    alt={dashboard.mosqueName}
                    width={96}
                    height={96}
                    unoptimized
                    className="h-full w-full object-cover"
                    onError={() => setAvatarFailed(true)}
                  />
                ) : (
                  <MasjidIcon className="h-10 w-10" strokeWidth={1.75} aria-hidden="true" />
                )}
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                <h2 className="truncate text-xl font-bold text-[#0c1717]">
                  {dashboard.mosqueName}
                </h2>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#dff7e8] px-3 py-1 font-mono text-xs font-bold text-[#173d32]">
                    ID Masjid: {dashboard.ltmnuCode || "-"}
                  </span>
                  {dashboard.ltmnuCode ? <LtmnuTierBadge ltmnuCode={dashboard.ltmnuCode} /> : null}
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
              {canRequestPublication(dashboard) ? (
                <Button
                  type="button"
                  size="md"
                  isLoading={isSubmitting}
                  onClick={() =>
                    void runAction(
                      () => mosquesApi.requestPublication(dashboard.mosqueId),
                      "Gagal mengajukan izin publikasi.",
                    )
                  }
                  leftIcon={<Globe className="h-3.5 w-3.5" strokeWidth={1.75} />}
                >
                  Ajukan Izin Publikasi
                </Button>
              ) : null}
              {isWaitingPublicationApproval(dashboard) ? (
                <div className="rounded-lg border border-[#fde68a] bg-[#fffbeb] px-3.5 py-2 text-xs font-semibold text-[#92400e]">
                  Publikasi: Menunggu Persetujuan Super Admin
                </div>
              ) : null}
            </div>
          </div>
        </section>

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

            <Button
              type="button"
              variant="outline"
              color="primary"
              size="sm"
              rightIcon={ChevronRight}
              onClick={handleNavigate(APP_ROUTES.DASHBOARD_PROFILE)}
              className="min-h-11 shrink-0 rounded-xl border-[#078447] bg-white px-3.5 text-xs font-bold text-[#087642] hover:bg-[#e4f8eb]"
            >
              Lengkapi Data
            </Button>
          </div>

          <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm lg:col-span-7">
            <div className="grid grid-cols-2 divide-y divide-[#e2e8f0] sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {summaryStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="flex items-start gap-2.5 p-2 sm:px-3 sm:py-1">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#16734f]" strokeWidth={1.75} />
                    <div>
                      <p className="text-xs text-[#64748b]">{stat.label}</p>
                      <p className="tabular-nums mt-0.5 text-sm font-bold text-[#172b24]">
                        {stat.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section>
          <h2 className="mb-3 text-base font-bold text-[#172b24]">Kelola Data Masjid</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {QUICK_LINKS.map((card) => {
              const Icon = card.icon;
              return (
                <Button
                  key={card.href}
                  type="button"
                  variant="ghost"
                  color="secondary"
                  onClick={handleNavigate(card.href)}
                  className="h-auto min-h-[88px] w-full items-start justify-start gap-3.5 whitespace-normal rounded-2xl border border-[#dce6e7] bg-white p-4 text-left shadow-xs hover:-translate-y-0.5 hover:border-[#0bb65d] hover:bg-white hover:shadow-md"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#e4f8eb] text-[#078447]">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-[#172b24]">{card.title}</span>
                    <span className="mt-0.5 block text-xs font-normal text-[#64748b]">
                      {card.desc}
                    </span>
                  </span>
                </Button>
              );
            })}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <DashboardTrackingCard
            steps={trackingSteps}
            canSubmit={canSubmitVerification(dashboard.verificationStatus)}
            onOpenConfirm={() => setIsConfirmOpen(true)}
          />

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
              <div className="divide-y divide-[#e2e8f0] text-sm">
                {dashboard.recentActivities.map((act) => (
                  <div
                    key={`${act.id}-${act.createdAt}`}
                    className="flex items-center justify-between gap-3 py-2.5"
                  >
                    <span className="font-medium text-[#172b24]">
                      {formatActivityActionLabel(act.action)}
                    </span>
                    <span
                      suppressHydrationWarning
                      className="tabular-nums shrink-0 text-xs text-[#64748b]"
                    >
                      {new Date(act.createdAt).toLocaleString("id-ID", {
                        timeZone: "Asia/Jakarta",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <ReportsExportCard
          actorRole={UserRole.PENGURUS_MASJID}
          districtStats={[]}
          totalMosques={1}
          onPreparePrintReport={setPrintReport}
        />

        <Modal
          open={isConfirmOpen}
          title="Konfirmasi Pengajuan Verifikasi"
          onClose={() => setIsConfirmOpen(false)}
          onSubmit={() =>
            void runAction(
              () => mosquesApi.submitForVerification(dashboard.mosqueId),
              "Gagal mengajukan verifikasi.",
              true,
            )
          }
          submitText="Ya, Ajukan Verifikasi"
          submitLoading={isSubmitting}
          cancelText="Batal"
        >
          <p>
            Apakah Anda yakin ingin mengajukan verifikasi untuk{" "}
            <strong>{dashboard.mosqueName}</strong> kepada Admin LTMNU Kota Tangerang?
          </p>
        </Modal>
      </div>

      <ReportsPrintableDocument report={printReport} />
    </>
  );
}
