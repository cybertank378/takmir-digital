"use client";

import { QrCode, Send } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { useBrandingRequestsApi } from "@/modules/branding-requests/presentation/hooks/useBrandingRequestsApi";
import { BrandingRequestsDetailCard } from "@/sections/branding-requests/molecules/BrandingRequestsDetailCard";
import { Button } from "@/shared-ui/components/Button";
import { TextArea } from "@/shared-ui/components/TextArea";
import { TextInput } from "@/shared-ui/components/TextInput";

interface BrandingRequestPanelProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function BrandingRequestPanel({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  initialRequests,
}: BrandingRequestPanelProps) {
  const brandingApi = useBrandingRequestsApi();
  const [requests, setRequests] = useState<readonly BrandingRequestDTO[]>(initialRequests);
  const [selectedType, setSelectedType] = useState<DomainBrandingRequestType>("QR_CODE_LTMNU");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await brandingApi.submitRequest({
        mosqueId,
        type: selectedType,
        notes: notes || null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengirim pengajuan.",
        });
        return;
      }

      const created = result.data;
      setRequests((prev) => [created, ...prev]);
      setNotes("");
      setFeedback({
        ok: true,
        text: "Permohonan identitas LTMNU berhasil diajukan.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Banner Identitas Masjid */}
      <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
          <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-base font-bold text-[#172b24]">
            {mosqueName}
          </strong>
          <small className="text-xs text-[#64748b]">
            Formulir pengajuan QR LTMNU dan plang/papanisasi
          </small>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#eaf5ef] px-3 py-1.5 text-xs font-bold text-[#16734f]">
            {ltmnuCode}
          </span>
          {canPrintQr ? (
            <Link
              href="/dashboard/qr-card"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-lg bg-[#064d36] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#16734f]"
            >
              <QrCode className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span>Cetak Kartu QR</span>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Section Head */}
      <div>
        <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
          FORMULIR PENGAJUAN
        </span>
        <h2 className="text-lg font-bold text-[#172b24]">Pengajuan QR LTMNU &amp; Plang</h2>
        <p className="mt-1 text-sm text-[#64748b]">
          Formulir permohonan fasilitas identitas masjid/mushollah NU kepada LTMNU Kota Tangerang.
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

      <form onSubmit={handleSubmit}>
        <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
          <h3 className="mb-3 text-[15px] font-bold text-[#244c39]">Identitas Pengajuan</h3>
          <p className="mb-3.5 text-sm text-[#475569]">Dengan ini kami Takmir</p>

          <TextInput label="Nama Masjid/Mushollah" required value={mosqueName} readOnly />

          <p className="mt-4 mb-3 text-sm font-semibold text-[#475569]">mengajukan permohonan:</p>

          <div className="grid gap-3">
            <label
              className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                selectedType === "QR_CODE_LTMNU"
                  ? "border-[#16734f] bg-[#f3faf6]"
                  : "border-[#e2e8f0] bg-white hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name="requestType"
                value="QR_CODE_LTMNU"
                checked={selectedType === "QR_CODE_LTMNU"}
                onChange={() => setSelectedType("QR_CODE_LTMNU")}
                className="mt-1 accent-[#16734f]"
              />
              <span className="grid gap-1">
                <strong className="text-sm text-[#172b24]">
                  Opsi 1. QR Code LTMNU Kota Tangerang
                </strong>
                <small className="text-xs text-[#64748b]">
                  Permohonan penerbitan QR Code identitas masjid/mushollah oleh LTMNU Kota
                  Tangerang.
                </small>
              </span>
            </label>

            <label
              className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                selectedType === "PLANG_PAPANISASI"
                  ? "border-[#16734f] bg-[#f3faf6]"
                  : "border-[#e2e8f0] bg-white hover:bg-slate-50"
              }`}
            >
              <input
                type="radio"
                name="requestType"
                value="PLANG_PAPANISASI"
                checked={selectedType === "PLANG_PAPANISASI"}
                onChange={() => setSelectedType("PLANG_PAPANISASI")}
                className="mt-1 accent-[#16734f]"
              />
              <span className="grid gap-1">
                <strong className="text-sm text-[#172b24]">
                  Opsi 2. QR Code &amp; Plang/Papanisasi Masjid/Mushollah NU
                </strong>
                <small className="text-xs text-[#64748b]">
                  Permohonan QR Code serta plang atau papanisasi identitas Masjid/Mushollah NU.
                </small>
              </span>
            </label>
          </div>

          <div className="mt-4">
            <TextArea
              label="Catatan Tambahan (Opsional)"
              rows={3}
              placeholder="Tuliskan keterangan tambahan jika diperlukan"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
          <span className="text-xs text-[#64748b]">Kolom bertanda * wajib diisi.</span>
          <Button
            type="submit"
            isLoading={isSubmitting}
            leftIcon={<Send className="h-4 w-4" strokeWidth={1.75} />}
          >
            Kirim Pengajuan
          </Button>
        </div>
      </form>

      {/* Riwayat Pengajuan */}
      <div className="mt-3">
        <div className="mb-3">
          <h3 className="text-base font-bold text-[#172b24]">
            Riwayat Pengajuan QR LTMNU &amp; Plang
          </h3>
          <p className="text-xs text-[#64748b]">
            Daftar permohonan identitas resmi yang telah diajukan oleh takmir masjid ini.
          </p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
          {requests.length === 0 ? (
            <p className="p-6 text-center text-sm text-[#64748b]">
              Belum ada pengajuan QR Code atau Plang. Pilih salah satu opsi di atas untuk
              mengajukan.
            </p>
          ) : (
            <div className="divide-y divide-[#e2e8f0]">
              {requests.map((req) => (
                <div key={req.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#172b24]">
                      {req.type === "QR_CODE_LTMNU"
                        ? "QR Code LTMNU Kota Tangerang"
                        : "Plang / Papanisasi Masjid/Mushollah NU"}
                    </span>
                    <BrandingRequestsDetailCard
                      statusLabel={req.status}
                      isCompleted={req.status === "SELESAI"}
                    />
                  </div>
                  {req.notes ? (
                    <p className="mt-1.5 text-xs text-[#172b24]">Catatan Pengurus: {req.notes}</p>
                  ) : null}
                  {req.adminNotes ? (
                    <p className="mt-1 text-xs text-[#16734f]">
                      Catatan Admin LTMNU: {req.adminNotes}
                    </p>
                  ) : null}
                  <p className="tabular-nums mt-2 text-xs text-[#64748b]">
                    Diajukan: {new Date(req.createdAt).toLocaleString("id-ID")}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
