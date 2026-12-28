"use client";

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
  type ApprovalDecision,
  type ApprovalKpiStats,
  ATTENTION_STATUSES,
  type CompletionStatItem,
  type DistrictRecapItem,
  PENDING_STATUSES,
  resolveCompletionStatus,
  type StatusFilterValue,
} from "@/sections/approvals/utils/approvalsHelpers";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";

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
  const [pendingDecision, setPendingDecision] = useState<ApprovalDecision | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const kpis = useMemo<ApprovalKpiStats>(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => PENDING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter(
      (m) => m.verificationStatus === VerificationStatus.TERVERIFIKASI,
    ).length;
    const revision = mosques.filter((m) => ATTENTION_STATUSES.has(m.verificationStatus)).length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const districtRecap = useMemo<readonly DistrictRecapItem[]>(() => {
    const byDistrict = new Map<
      string,
      { total: number; verified: number; waiting: number; attention: number }
    >();
    for (const m of mosques) {
      const key = m.districtName.trim() || "Tidak Diketahui";
      const cur = byDistrict.get(key) ?? { total: 0, verified: 0, waiting: 0, attention: 0 };
      cur.total += 1;
      if (m.verificationStatus === VerificationStatus.TERVERIFIKASI) cur.verified += 1;
      else if (PENDING_STATUSES.has(m.verificationStatus)) cur.waiting += 1;
      else if (ATTENTION_STATUSES.has(m.verificationStatus)) cur.attention += 1;
      byDistrict.set(key, cur);
    }
    return [...byDistrict.entries()]
      .map(([districtName, stats]) => ({ districtName, ...stats }))
      .sort((a, b) => b.total - a.total || a.districtName.localeCompare(b.districtName, "id-ID"));
  }, [mosques]);

  const completionStats = useMemo<readonly CompletionStatItem[]>(() => {
    const total = mosques.length;
    let complete = 0;
    let draft = 0;
    let empty = 0;
    for (const m of mosques) {
      const st = resolveCompletionStatus(m.completionPercentage);
      if (st === DataCompletionStatus.LENGKAP) complete += 1;
      else if (st === DataCompletionStatus.DRAFT) draft += 1;
      else empty += 1;
    }
    const pct = (count: number) => (total > 0 ? Math.round((count / total) * 100) : 0);
    return [
      {
        status: DataCompletionStatus.LENGKAP,
        label: "Data Lengkap (100%)",
        count: complete,
        percentage: pct(complete),
        color: "#16734f",
      },
      {
        status: DataCompletionStatus.DRAFT,
        label: "Sebagian Terisi (Draft)",
        count: draft,
        percentage: pct(draft),
        color: "#f59e0b",
      },
      {
        status: DataCompletionStatus.BELUM_MENGISI,
        label: "Belum Mengisi (0%)",
        count: empty,
        percentage: pct(empty),
        color: "#94a3b8",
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
        (m.ltmnuCode ?? "").toLowerCase().includes(q) ||
        m.districtName.toLowerCase().includes(q)
      );
    });
  }, [mosques, search, statusFilter, districtFilter]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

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
      notifyNotificationsChanged();
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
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
