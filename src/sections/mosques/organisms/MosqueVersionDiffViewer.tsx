"use client";

import { ArrowLeft, CheckCircle2, ClipboardCheck, History, QrCode, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PublicationStatus, UserRole, VerificationStatus } from "@/libs/enums";
import type { MosqueVersionHistoryEntryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { Badge } from "@/shared-ui/components/Badge";
import Button from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { Modal } from "@/shared-ui/components/Modal";
import TextAreaField from "@/shared-ui/components/TextAreaField";

interface MosqueVersionDiffViewerProps {
  mosque: MosqueProfileDTO;
  history: readonly MosqueVersionHistoryEntryDTO[];
  actorRole: typeof UserRole.ADMIN_LTMNU | typeof UserRole.SUPER_ADMIN;
}

function formatDiffValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "- (kosong)";
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return "- (kosong)";
    return value
      .map((item) => {
        if (item && typeof item === "object") {
          const record = item as { platform?: unknown; handleOrUrl?: unknown };
          if (record.platform || record.handleOrUrl) {
            return `${String(record.platform ?? "")}: ${String(record.handleOrUrl ?? "")}`.trim();
          }
          return JSON.stringify(item);
        }
        return String(item);
      })
      .join(", ");
  }
  if (typeof value === "boolean") {
    return value ? "Ya" : "Tidak";
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

function getVerificationBadgeVariant(
  status: string,
): "active" | "warning" | "neutral" | "danger" | "info" {
  switch (status) {
    case "TERVERIFIKASI":
      return "active";
    case "DIREKOMENDASIKAN":
      return "info";
    case "DIAJUKAN":
    case "DALAM_PEMERIKSAAN":
      return "warning";
    case "PERLU_REVISI":
    case "DITOLAK":
      return "danger";
    default:
      return "neutral";
  }
}

export function MosqueVersionDiffViewer({
  mosque,
  history,
  actorRole,
}: MosqueVersionDiffViewerProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [verificationStatus, setVerificationStatus] = useState(mosque.verificationStatus);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingAction, setPendingAction] = useState<
    | { type: "START_REVIEW" }
    | { type: "RECOMMEND"; decision: "DIREKOMENDASIKAN" | "PERLU_REVISI" }
    | null
  >(null);

  const canStartReview = verificationStatus === "DIAJUKAN" || verificationStatus === "PERLU_REVISI";
  const canRecommend = verificationStatus === "DALAM_PEMERIKSAAN";

  const handleOpenRecommendModal = (decision: "DIREKOMENDASIKAN" | "PERLU_REVISI") => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (notes.trim().length < 5) {
      setErrorMessage(
        "Catatan pemeriksaan wajib diisi minimal 5 karakter sebelum mengirim rekomendasi.",
      );
      return;
    }
    setPendingAction({ type: "RECOMMEND", decision });
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      if (pendingAction.type === "START_REVIEW") {
        const result = await mosquesApi.startReview(mosque.id);
        if (!result.ok) {
          setErrorMessage(result.message ?? "Gagal memulai pemeriksaan masjid.");
          setPendingAction(null);
          return;
        }
        setVerificationStatus("DALAM_PEMERIKSAAN");
        setSuccessMessage("Status masjid diperbarui menjadi DALAM_PEMERIKSAAN.");
      } else {
        const result = await mosquesApi.submitRecommendation(
          mosque.id,
          pendingAction.decision,
          notes.trim(),
        );
        if (!result.ok) {
          setErrorMessage(result.message ?? "Gagal menyimpan rekomendasi admin.");
          setPendingAction(null);
          return;
        }
        setVerificationStatus(pendingAction.decision);
        setSuccessMessage(
          pendingAction.decision === "DIREKOMENDASIKAN"
            ? "Masjid berhasil direkomendasikan ke Super Admin."
            : "Masjid dikembalikan ke pengurus untuk revisi.",
        );
        setNotes("");
      }
      setPendingAction(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/dashboard/mosques"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-4 py-2 text-sm font-medium text-[#172b24] transition-colors hover:bg-[#f4f7f5]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Kembali ke Daftar Masjid</span>
        </Link>

        {verificationStatus === VerificationStatus.TERVERIFIKASI &&
          mosque.publicationStatus === PublicationStatus.DISETUJUI ? (
          <Link
            href={`/dashboard/qr-card?mosqueId=${mosque.id}`}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#16734f]/30 bg-[#eaf5ef] px-4 py-2 text-sm font-semibold text-[#064d36] transition-colors hover:bg-[#d7ece1]"
          >
            <QrCode className="h-4 w-4" strokeWidth={1.75} />
            <span>Cetak Kartu QR</span>
          </Link>
        ) : null}

        {actorRole === UserRole.SUPER_ADMIN && verificationStatus === "DIREKOMENDASIKAN" ? (
          <Link
            href="/dashboard/approvals"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#064d36] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#16734f]"
          >
            <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
            <span>Buka Halaman Persetujuan Super Admin</span>
          </Link>
        ) : null}
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="rounded-lg border border-[#bbf7d0] bg-[#eaf5ef] px-4 py-3 text-sm text-[#064d36]"
        >
          {successMessage}
        </div>
      ) : null}

      <Card
        title={mosque.name}
        subtitle={`${mosque.ltmnuCode} · ${mosque.type} · Versi Profil v${mosque.version}`}
        headerAction={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={getVerificationBadgeVariant(verificationStatus)}>
              {verificationStatus.replaceAll("_", " ")}
            </Badge>
            <Badge variant={mosque.publicationStatus === "DISETUJUI" ? "active" : "neutral"}>
              Publikasi: {mosque.publicationStatus.replaceAll("_", " ")}
            </Badge>
          </div>
        }
      >
        <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <dt className="text-xs text-[#64748b]">Kecamatan / Kelurahan</dt>
            <dd className="mt-0.5 font-medium text-[#172b24]">
              {mosque.districtName} / {mosque.subDistrictName}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748b]">Nomor SIMAS</dt>
            <dd className="mt-0.5 font-mono text-[#172b24]">{mosque.simasNumber ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748b]">Kelengkapan Data</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-[#064d36]">
              {mosque.completionPercentage}% ({mosque.dataCompletionStatus})
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <dt className="text-xs text-[#64748b]">Alamat Lengkap</dt>
            <dd className="mt-0.5 text-[#172b24]">{mosque.fullAddress}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748b]">Identitas Ke-NU-an</dt>
            <dd className="mt-0.5 text-[#172b24]">{mosque.keNuanIdentity ?? "-"}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748b]">Tipologi &amp; Kapasitas</dt>
            <dd className="mt-0.5 tabular-nums text-[#172b24]">
              {mosque.typology ?? "-"} · {mosque.capacity ? `${mosque.capacity} jamaah` : "-"}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#64748b]">Dokumen Terunggah</dt>
            <dd className="mt-0.5 tabular-nums text-[#172b24]">{mosque.documents.length} berkas</dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-[#e2e8f0] pt-4">
          <h3 className="text-sm font-semibold text-[#172b24]">Dokumen Terunggah</h3>
          {mosque.documents.length === 0 ? (
            <p className="mt-2 text-xs text-[#64748b]">Belum ada dokumen yang diunggah.</p>
          ) : (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {mosque.documents.map((doc) => {
                const fileUrl = `/api/files/${encodeURIComponent(doc.id)}`;
                const isImage = doc.mimeType.startsWith("image/");
                return (
                  <div
                    key={doc.id}
                    className="flex items-center gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3"
                  >
                    {isImage ? (
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="block h-14 w-14 shrink-0 overflow-hidden rounded-md border border-[#e2e8f0] bg-white"
                      >
                        <img
                          src={fileUrl}
                          alt={doc.fileName}
                          className="h-full w-full object-cover"
                        />
                      </a>
                    ) : null}
                    <div className="min-w-0 flex-1">
                      <Badge variant="info">{doc.category.replaceAll("_", " ")}</Badge>
                      <p
                        className="mt-1 truncate text-xs font-medium text-[#172b24]"
                        title={doc.fileName}
                      >
                        {doc.fileName}
                      </p>
                      <a
                        href={fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-0.5 inline-block text-xs font-semibold text-[#064d36] underline hover:text-[#16734f]"
                      >
                        Lihat Berkas
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {canStartReview || canRecommend ? (
          <div className="mt-6 space-y-4 border-t border-[#e2e8f0] pt-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#064d36]">
              <ClipboardCheck className="h-4 w-4" strokeWidth={1.75} />
              <span>Tindakan Pemeriksaan Admin LTMNU</span>
            </div>

            {canStartReview ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e2e8f0] bg-[#f4f7f5] p-4">
                <p className="text-sm text-[#172b24]">
                  Profil siap diperiksa. Klik tombol berikut untuk mengunci status menjadi{" "}
                  <strong>DALAM_PEMERIKSAAN</strong>.
                </p>
                <Button
                  variant="filled"
                  color="primary"
                  onClick={() => setPendingAction({ type: "START_REVIEW" })}
                >
                  Mulai Pemeriksaan
                </Button>
              </div>
            ) : null}

            {canRecommend ? (
              <div className="space-y-4">
                <TextAreaField
                  label="Catatan Hasil Pemeriksaan"
                  rows={3}
                  required
                  placeholder="Tuliskan hasil verifikasi dokumen dan profil (wajib minimal 5 karakter)..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div className="flex flex-wrap items-center justify-end gap-3">
                  <Button
                    variant="filled"
                    color="error"
                    onClick={() => handleOpenRecommendModal("PERLU_REVISI")}
                    leftIcon={RotateCcw}
                  >
                    Kembalikan untuk Revisi
                  </Button>
                  <Button
                    variant="filled"
                    color="primary"
                    onClick={() => handleOpenRecommendModal("DIREKOMENDASIKAN")}
                    leftIcon={CheckCircle2}
                  >
                    Rekomendasikan ke Super Admin
                  </Button>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Card>

      <Card
        title="Riwayat Perubahan Versi &amp; Diff Viewer"
        subtitle="Perbandingan field yang berubah pada setiap penyimpanan profil"
      >
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-[#e2e8f0] py-10 text-center text-sm text-[#64748b]">
            <History className="mb-2 h-6 w-6 text-[#64748b]" strokeWidth={1.75} />
            <p>Belum ada riwayat perubahan versi untuk masjid ini.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {history.map((entry) => (
              <div key={entry.id} className="rounded-lg border border-[#e2e8f0] bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] pb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="info">Versi v{entry.version}</Badge>
                    <span className="text-sm font-semibold text-[#172b24]">
                      {entry.changedByName}
                    </span>
                    {entry.reason ? (
                      <span className="text-xs text-[#64748b]">({entry.reason})</span>
                    ) : null}
                  </div>
                  <span className="text-xs tabular-nums text-[#64748b]">
                    {new Date(entry.createdAt).toLocaleString("id-ID")}
                  </span>
                </div>

                {entry.diffs.length === 0 ? (
                  <p className="mt-3 text-xs text-[#64748b]">
                    Tidak ada perbedaan nilai field yang tercatat pada versi ini.
                  </p>
                ) : (
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#e2e8f0] text-[#64748b]">
                          <th className="py-2 pr-3 font-semibold">Field</th>
                          <th className="px-3 py-2 font-semibold">Nilai Sebelumnya</th>
                          <th className="py-2 pl-3 font-semibold">Nilai Baru</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#e2e8f0]">
                        {entry.diffs.map((diff) => (
                          <tr key={diff.field}>
                            <td className="py-2 pr-3 font-mono font-medium text-[#172b24]">
                              {diff.field}
                            </td>
                            <td className="px-3 py-2 text-red-700">
                              <span className="rounded bg-red-50 px-1.5 py-0.5">
                                {formatDiffValue(diff.oldValue)}
                              </span>
                            </td>
                            <td className="py-2 pl-3 text-[#064d36]">
                              <span className="rounded bg-[#eaf5ef] px-1.5 py-0.5">
                                {formatDiffValue(diff.newValue)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal
        open={pendingAction !== null}
        title={
          pendingAction?.type === "START_REVIEW"
            ? "Mulai Pemeriksaan Profil"
            : pendingAction?.decision === "DIREKOMENDASIKAN"
              ? "Konfirmasi Rekomendasi"
              : "Konfirmasi Permintaan Revisi"
        }
        onClose={() => {
          if (!isSubmitting) setPendingAction(null);
        }}
        onSubmit={() => void handleConfirmAction()}
        submitText="Ya, Lanjutkan"
        submitColor={
          pendingAction?.type === "RECOMMEND" && pendingAction.decision === "PERLU_REVISI"
            ? "error"
            : "primary"
        }
        submitLoading={isSubmitting}
        cancelText="Batal"
      >
        <p className="text-sm text-[#172b24]">
          {pendingAction?.type === "START_REVIEW"
            ? `Status verifikasi ${mosque.name} akan berubah menjadi DALAM_PEMERIKSAAN.`
            : pendingAction?.decision === "DIREKOMENDASIKAN"
              ? `Anda akan merekomendasikan ${mosque.name} kepada Super Admin untuk keputusan verifikasi akhir.`
              : `Anda akan mengembalikan profil ${mosque.name} kepada pengurus agar diperbaiki sesuai catatan.`}
        </p>
      </Modal>
    </div>
  );
}