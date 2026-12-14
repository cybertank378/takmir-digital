"use client";

import { Check, CheckCircle2, ExternalLink, Play, RotateCcw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole, VerificationStatus } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { VerifiedMosqueQrPanel } from "@/sections/approvals/organisms/VerifiedMosqueQrPanel";
import { VerificationCompletionCard } from "@/sections/verifications/molecules/VerificationCompletionCard";
import { VerificationTabContent } from "@/sections/verifications/molecules/VerificationTabContent";
import {
  DETAIL_TABS,
  type DetailTabKey,
  getStatusPill,
} from "@/sections/verifications/utils/verificationsHelpers";
import { Button } from "@/shared-ui/components/Button";
import { MasjidIcon } from "@/shared-ui/components/Icons";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface VerificationDetailPanelProps {
  readonly selected: AdminMosqueSummaryDTO | null;
  readonly userRole: DomainUserRole;
  readonly activeTab: DetailTabKey;
  readonly notes: string;
  readonly isSubmitting: boolean;
  readonly onTabChange: (tab: DetailTabKey) => void;
  readonly onNotesChange: (value: string) => void;
  readonly onStartReview: () => void;
  readonly onRecommend: (decision: "DIREKOMENDASIKAN" | "PERLU_REVISI") => void;
}

export function VerificationDetailPanel({
  selected,
  userRole,
  activeTab,
  notes,
  isSubmitting,
  onTabChange,
  onNotesChange,
  onStartReview,
  onRecommend,
}: VerificationDetailPanelProps) {
  const router = useRouter();

  const tabItems: readonly TabItem<DetailTabKey>[] = useMemo(
    () => DETAIL_TABS.map((tab) => ({ value: tab.key, label: tab.label })),
    [],
  );

  const handleOpenMosqueDetail = () => {
    if (!selected) return;
    router.push(APP_ROUTES.dashboardMosqueDetail(selected.id));
  };

  const handleOpenQrPdfPage = () => {
    if (!selected) return;
    router.push(APP_ROUTES.dashboardQrCard(selected.id));
  };

  const showVerifiedQrPanel =
    userRole === UserRole.SUPER_ADMIN &&
    selected?.verificationStatus === VerificationStatus.TERVERIFIKASI;

  return (
    <section className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-xs lg:col-span-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-base font-bold text-[#172b24]">Detail Verifikasi Pendaftaran</h2>
        {selected ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleOpenMosqueDetail}
            rightIcon={
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            }
            className="border-[#e2e8f0] bg-white font-semibold text-[#064d36] hover:bg-[#eaf5ef]"
          >
            Detail Lengkap
          </Button>
        ) : null}
      </div>

      {selected ? (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                <MasjidIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3 className="truncate text-lg font-bold text-[#172b24]">{selected.name}</h3>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded bg-[#eef2ff] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#1d4ed8]">
                    {selected.ltmnuCode}
                  </span>
                  <span className="rounded bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                    {selected.districtName}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#64748b]">
                  {selected.fullAddress?.trim()
                    ? selected.fullAddress
                    : `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}, Kota Tangerang`}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${
                getStatusPill(selected.verificationStatus).className
              }`}
            >
              {getStatusPill(selected.verificationStatus).label}
            </span>
          </div>

          {showVerifiedQrPanel ? (
            <VerifiedMosqueQrPanel mosque={selected} onOpenPdfPage={handleOpenQrPdfPage} />
          ) : null}

          <Tabs
            items={tabItems}
            value={activeTab}
            onChange={onTabChange}
            variant="underline"
            ariaLabel="Tab detail verifikasi masjid"
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <VerificationTabContent
              selected={selected}
              activeTab={activeTab}
              onOpenMosqueDetail={handleOpenMosqueDetail}
            />
            <VerificationCompletionCard completionPercentage={selected.completionPercentage} />
          </div>

          {selected.verificationStatus === "DIAJUKAN" ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
              <p className="text-xs text-[#64748b]">
                Mulai pemeriksaan berkas sebelum memberikan rekomendasi verifikasi.
              </p>
              <Button
                type="button"
                loading={isSubmitting}
                leftIcon={Play}
                onClick={onStartReview}
              >
                Mulai Pemeriksaan
              </Button>
            </div>
          ) : selected.verificationStatus === "DALAM_PEMERIKSAAN" ? (
            <div className="space-y-3 border-t border-[#e2e8f0] pt-4">
              <TextAreaField
                aria-label="Catatan pemeriksaan Admin LTMNU"
                rows={2}
                size="sm"
                placeholder="Catatan pemeriksaan (opsional untuk rekomendasi, wajib minimal 5 karakter jika dikembalikan untuk perbaikan)..."
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
              />
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <Button
                  type="button"
                  loading={isSubmitting}
                  leftIcon={Check}
                  onClick={() => onRecommend("DIREKOMENDASIKAN")}
                  fullWidth
                >
                  Setujui &amp; Rekomendasikan
                </Button>
                <Button
                  type="button"
                  variant="label"
                  color="warning"
                  loading={isSubmitting}
                  leftIcon={RotateCcw}
                  onClick={() => onRecommend("PERLU_REVISI")}
                  fullWidth
                >
                  Kembalikan untuk Perbaikan
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-xs text-[#475569]">
              <span className="flex items-center gap-2 font-medium">
                <CheckCircle2 className="h-4 w-4 text-[#16734f]" aria-hidden="true" />
                Status saat ini: {getStatusPill(selected.verificationStatus).label}.
              </span>
              <Button
                type="button"
                variant="label"
                color="primary"
                size="sm"
                onClick={handleOpenMosqueDetail}
              >
                Lihat Riwayat &amp; Detail
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="py-12 text-center text-sm text-[#64748b]">
          Pilih pendaftaran di sebelah kiri untuk melihat detail verifikasi.
        </div>
      )}
    </section>
  );
}
