"use client";

import { Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { DataCompletionStatus, VerificationStatus } from "@/libs/enums";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { ApprovalDecisionModal } from "@/sections/approvals/molecules/ApprovalDecisionModal";
import { ApprovalsKpiCards } from "@/sections/approvals/molecules/ApprovalsKpiCards";
import { ApprovalDetailPanel } from "@/sections/approvals/organisms/ApprovalDetailPanel";
import { ApprovalsAnalyticsRow } from "@/sections/approvals/organisms/ApprovalsAnalyticsRow";
import { ApprovalsListPanel } from "@/sections/approvals/organisms/ApprovalsListPanel";
import {
  ATTENTION_STATUSES,
  type ApprovalDecision,
  type CompletionStatItem,
  type DistrictRecapItem,
  PENDING_STATUSES,
  resolveCompletionStatus,
  type StatusFilterValue,
} from "@/sections/approvals/utils/approvalsHelpers";

interface SuperAdminApprovalsWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function SuperAdminApprovalsWorkspace({
  initialMosques,
}: SuperAdminApprovalsWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("BELUM_TERVERIFIKASI");
  const [districtFilter, setDistrictFilter] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<ApprovalDecision | null>(null);

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => PENDING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter(
      (m) => m.verificationStatus === VerificationStatus.TERVERIFIKASI,
    ).length;
    const revision = mosques.filter(
      (m) => m.verificationStatus === VerificationStatus.PERLU_REVISI,
    ).length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const districtRecap = useMemo<readonly DistrictRecapItem[]>(() => {
    const grouped = new Map<
      string,
      { total: number; verified: number; waiting: number; attention: number }
    >();

    for (const mosque of mosques) {
      const key = mosque.districtName || "Tidak Diketahui";
      const current = grouped.get(key) ?? {
        total: 0,
        verified: 0,
        waiting: 0,
        attention: 0,
      };
      current.total += 1;
      if (mosque.verificationStatus === VerificationStatus.TERVERIFIKASI) {
        current.verified += 1;
      } else if (PENDING_STATUSES.has(mosque.verificationStatus)) {
        current.waiting += 1;
      } else if (ATTENTION_STATUSES.has(mosque.verificationStatus)) {
        current.attention += 1;
      }
      grouped.set(key, current);
    }

    return Array.from(grouped.entries())
      .map(([districtName, stats]) => ({ districtName, ...stats }))
      .sort((a, b) => b.total - a.total || a.districtName.localeCompare(b.districtName));
  }, [mosques]);

  const completionStats = useMemo<readonly CompletionStatItem[]>(() => {
    const total = mosques.length;
    let lengkap = 0;
    let draft = 0;
    let belumMengisi = 0;

    for (const mosque of mosques) {
      const status = resolveCompletionStatus(mosque.completionPercentage);
      if (status === DataCompletionStatus.LENGKAP) {
        lengkap += 1;
      } else if (status === DataCompletionStatus.DRAFT) {
        draft += 1;
      } else {
        belumMengisi += 1;
      }
    }

    const toPct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);

    return [
      {
        status: DataCompletionStatus.LENGKAP,
        label: "Data Lengkap (100%)",
        count: lengkap,
        percentage: toPct(lengkap),
        color: "#16734f",
      },
      {
        status: DataCompletionStatus.DRAFT,
        label: "Sedang Diisi (Draft)",
        count: draft,
        percentage: toPct(draft),
        color: "#f59e0b",
      },
      {
        status: DataCompletionStatus.BELUM_MENGISI,
        label: "Belum Mengisi (0%)",
        count: belumMengisi,
        percentage: toPct(belumMengisi),
        color: "#cbd5e1",
      },
    ];
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (districtFilter && m.districtName !== districtFilter) return false;
      if (
        statusFilter === "BELUM_TERVERIFIKASI" &&
        m.verificationStatus === VerificationStatus.TERVERIFIKASI
      ) {
        return false;
      }
      if (statusFilter === "MENUNGGU_PERSETUJUAN" && !PENDING_STATUSES.has(m.verificationStatus)) {
        return false;
      }
      if (
        statusFilter !== "ALL" &&
        statusFilter !== "BELUM_TERVERIFIKASI" &&
        statusFilter !== "MENUNGGU_PERSETUJUAN" &&
        m.verificationStatus !== statusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.ltmnuCode.toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q)
      );
    });
  }, [mosques, search, statusFilter, districtFilter]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleToggleDistrictFilter = (districtName: string) => {
    setDistrictFilter((prev) => (prev === districtName ? null : districtName));
  };

  const handleOpenModal = (decision: ApprovalDecision) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    if (!selected) return;
    if (
      (decision === VerificationStatus.PERLU_REVISI || decision === VerificationStatus.DITOLAK) &&
      notes.trim().length < 5
    ) {
      setErrorMessage(
        "Catatan wajib diisi minimal 5 karakter untuk keputusan revisi atau penolakan.",
      );
      return;
    }
    setPendingDecision(decision);
  };

  const handleConfirm = async () => {
    if (!selected || !pendingDecision) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await mosquesApi.superAdminApprove(
        selected.id,
        pendingDecision,
        notes.trim() || "Disetujui oleh Super Admin berdasarkan rekomendasi Admin LTMNU.",
      );
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal menyimpan keputusan verifikasi.");
        setPendingDecision(null);
        return;
      }

      setMosques((prev) =>
        prev.map((m) => (m.id === selected.id ? { ...m, verificationStatus: pendingDecision } : m)),
      );
      setSuccessMessage(
        pendingDecision === VerificationStatus.TERVERIFIKASI
          ? `${selected.name} resmi berstatus TERVERIFIKASI.`
          : pendingDecision === VerificationStatus.PERLU_REVISI
            ? `${selected.name} dikembalikan untuk revisi.`
            : `${selected.name} ditolak.`,
      );
      setNotes("");
      setPendingDecision(null);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3.5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#16734f] text-white shadow-xs">
          <Check className="h-5 w-5" strokeWidth={2.25} aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#172b24]">
            Persetujuan Verifikasi
          </h1>
          <p className="mt-0.5 text-sm text-[#64748b]">
            Tinjau hasil verifikasi dan berikan keputusan persetujuan pendaftaran masjid.
          </p>
        </div>
      </div>

      <ApprovalsKpiCards kpis={kpis} />

      <ApprovalsAnalyticsRow
        totalMosques={mosques.length}
        districtRecap={districtRecap}
        completionStats={completionStats}
        onToggleDistrictFilter={handleToggleDistrictFilter}
      />

      {errorMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="rounded-xl border border-[#bbf7d0] bg-[#eaf5ef] px-4 py-3 text-sm text-[#064d36]"
        >
          {successMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <ApprovalsListPanel
          mosques={filtered}
          selectedId={selected?.id ?? null}
          search={search}
          statusFilter={statusFilter}
          districtFilter={districtFilter}
          onSearchChange={setSearch}
          onStatusFilterChange={setStatusFilter}
          onClearDistrictFilter={() => setDistrictFilter(null)}
          onSelectMosque={(id) => {
            setSelectedId(id);
            setErrorMessage(null);
          }}
        />

        <ApprovalDetailPanel
          selected={selected}
          notes={notes}
          onNotesChange={setNotes}
          onNavigate={handleNavigate}
          onOpenDecisionModal={handleOpenModal}
        />
      </div>

      <ApprovalDecisionModal
        pendingDecision={pendingDecision}
        mosqueName={selected?.name ?? ""}
        isSubmitting={isSubmitting}
        onClose={() => setPendingDecision(null)}
        onConfirm={() => void handleConfirm()}
      />
    </div>
  );
}