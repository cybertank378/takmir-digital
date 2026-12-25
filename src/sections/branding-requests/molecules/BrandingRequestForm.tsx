"use client";

import { AlertTriangle, CheckCircle2, Clock, Info, Send } from "lucide-react";
import type { SubmitEvent } from "react";
import {
  BRANDING_REQUEST_PACKAGES,
  getBrandingRequestPackage,
} from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type { DomainBrandingRequestType } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { LtmnuTierBadge } from "@/sections/mosques/atoms/LtmnuTierBadge";
import { Button } from "@/shared-ui/components/Button";
import Checkbox from "@/shared-ui/components/Checkbox";
import TextField from "@/shared-ui/components/TextField";

export interface BrandingRequestFeedback {
  readonly ok: boolean;
  readonly text: string;
}

interface BrandingRequestFormProps {
  readonly mosqueName: string;
  readonly selectedType: DomainBrandingRequestType;
  readonly onSelectType: (type: DomainBrandingRequestType) => void;
  readonly isVerified?: boolean;
  readonly isAlreadyPublished?: boolean;
  readonly isSubmitting: boolean;
  readonly feedback: BrandingRequestFeedback | null;
  readonly onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function BrandingRequestForm({
  mosqueName,
  selectedType,
  onSelectType,
  isVerified = true,
  isAlreadyPublished = false,
  isSubmitting,
  feedback,
  onSubmit,
}: BrandingRequestFormProps) {
  const selectedPackage = getBrandingRequestPackage(selectedType);
  const isBlockedByAlreadyPublished = isAlreadyPublished && selectedType === "PUBLIKASI_PORTAL";
  const isSubmitDisabled = !isVerified || isBlockedByAlreadyPublished;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
          FORMULIR PENGAJUAN
        </span>
        <h2 className="text-lg font-bold text-[#172b24]">
          Pengajuan Publikasi, QR-LTMNU &amp; Papanisasi
        </h2>
        <p className="mt-1 text-sm text-[#64748b]">
          Formulir permohonan publikasi Portal Publik ASWAJA, pencetakan Stiker QR-LTMNU, dan
          papanisasi Masjid/Mushollah NU kepada LTMNU Kota Tangerang.
        </p>
      </div>

      {!isVerified ? (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3.5 text-xs leading-relaxed text-rose-950"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold text-rose-900">Data Masjid Belum Terverifikasi</p>
            <p>
              Pengajuan publikasi, cetak Stiker QR-LTMNU, maupun papanisasi baru dapat dikirim
              setelah profil masjid berstatus <strong>TERVERIFIKASI</strong> oleh LTMNU Kota
              Tangerang.
            </p>
          </div>
        </div>
      ) : null}

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3.5 text-xs leading-relaxed text-amber-950">
        <Clock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-bold text-amber-900">{selectedPackage.flowTitle}</p>
          <p>{selectedPackage.flowSummary}</p>
          <p className="flex items-start gap-1.5 text-amber-800">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{selectedPackage.waitingInfo}</span>
          </p>
        </div>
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

      <form onSubmit={onSubmit}>
        <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#244c39]">Identitas Pengajuan</h3>
          <p className="mb-3.5 text-sm text-[#475569]">Dengan ini kami Takmir</p>

          <TextField label="Nama Masjid/Mushollah" required value={mosqueName} readOnly />

          <p className="mt-4 mb-3 text-sm font-semibold text-[#475569]">mengajukan permohonan:</p>

          <fieldset
            aria-label="Pilihan Paket Permohonan Publikasi, QR-LTMNU, dan Papanisasi"
            className="grid gap-3 border-0 p-0"
          >
            {BRANDING_REQUEST_PACKAGES.map((option) => {
              const isSelected = selectedType === option.value;
              const isDisabledOption = isAlreadyPublished && option.value === "PUBLIKASI_PORTAL";

              const handleSelect = () => {
                if (!isDisabledOption) {
                  onSelectType(option.value);
                }
              };

              const optionId = `branding-request-option-${option.value.toLowerCase()}`;

              return (
                <label
                  key={option.value}
                  htmlFor={optionId}
                  className={`flex min-h-11 items-start gap-3 rounded-xl border p-4 transition-colors ${
                    isDisabledOption
                      ? "cursor-not-allowed border-[#e2e8f0] bg-slate-50/80 opacity-65"
                      : isSelected
                        ? "cursor-pointer border-[#16734f] bg-[#f3faf6]"
                        : "cursor-pointer border-[#e2e8f0] bg-white hover:bg-slate-50"
                  }`}
                >
                  <Checkbox
                    id={optionId}
                    name="requestType"
                    value={option.value}
                    checked={isSelected}
                    disabled={isDisabledOption}
                    onChange={handleSelect}
                    className="mt-0.5"
                  />
                  <span className="grid min-w-0 flex-1 gap-1.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <strong className="text-sm text-[#172b24]">{option.title}</strong>
                      <LtmnuTierBadge tier={option.targetTier} />
                      {isDisabledOption ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          Sudah Dipublikasikan
                        </span>
                      ) : null}
                    </span>
                    <small className="text-xs leading-relaxed text-[#64748b]">
                      {option.description}
                    </small>
                    <span className="mt-0.5 flex flex-wrap gap-1.5">
                      {option.scopes.map((scope) => (
                        <span
                          key={scope}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isSelected
                              ? "bg-[#16734f]/15 text-[#145b40]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {scope}
                        </span>
                      ))}
                    </span>
                  </span>
                </label>
              );
            })}
          </fieldset>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
          <span className="text-xs text-[#64748b]">Kolom bertanda * wajib diisi.</span>
          <Button
            type="submit"
            disabled={isSubmitDisabled}
            isLoading={isSubmitting}
            leftIcon={<Send className="h-4 w-4" strokeWidth={1.75} />}
          >
            Kirim Pengajuan
          </Button>
        </div>
      </form>
    </div>
  );
}
