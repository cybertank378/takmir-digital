"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";
import { VerificationsKpiCards } from "@/sections/verifications/molecules/VerificationsKpiCards";
import { VerificationDetailPanel } from "@/sections/verifications/organisms/VerificationDetailPanel";
import { VerificationListPanel } from "@/sections/verifications/organisms/VerificationListPanel";
import {
  type DetailTabKey,
  type VerificationStatusFilterValue,
  WAITING_STATUSES,
} from "@/sections/verifications/utils/verificationsHelpers";

interface AdminMosqueVerificationWorkspaceProps {
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly userRole: DomainUserRole;
}

export function AdminMosqueVerificationWorkspace({
  initialMosques,
  userRole,
}: AdminMosqueVerificationWorkspaceProps) {
  const mosquesApi = useMosquesApi();
  const router = useRouter();
  const [mosques, setMosques] = useState<AdminMosqueSummaryDTO[]>(() => [...initialMosques]);
  const [search, setSearch] = useState("");
  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] =
    useState<VerificationStatusFilterValue>("BELUM_TERVERIFIKASI");
  const [selectedId, setSelectedId] = useState<string>(initialMosques[0]?.id ?? "");
  const [activeTab, setActiveTab] = useState<DetailTabKey>("identity");
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const total = mosques.length;
    const waiting = mosques.filter((m) => WAITING_STATUSES.has(m.verificationStatus)).length;
    const verified = mosques.filter((m) => m.verificationStatus === "TERVERIFIKASI").length;
    const revision = mosques.filter((m) => m.verificationStatus === "PERLU_REVISI").length;
    return { total, waiting, verified, revision };
  }, [mosques]);

  const districtOptions = useMemo(() => {
    const unique = new Set<string>();
    for (const m of mosques) {
      const name = m.districtName.trim();
      if (name) unique.add(name);
    }
    return [...unique].sort((a, b) => a.localeCompare(b, "id-ID"));
  }, [mosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (districtFilter !== "ALL" && m.districtName !== districtFilter) {
        return false;
      }
      if (
        statusFilter === "BELUM_TERVERIFIKASI" &&
        m.verificationStatus === "TERVERIFIKASI"
      ) {
        return false;
      }
      if (statusFilter === "MENUNGGU_VERIFIKASI" && !WAITING_STATUSES.has(m.verificationStatus)) {
        return false;
      }
      if (
        statusFilter !== "ALL" &&
        statusFilter !== "BELUM_TERVERIFIKASI" &&
        statusFilter !== "MENUNGGU_VERIFIKASI" &&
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
  }, [mosques, search, districtFilter, statusFilter]);

  const selected = useMemo(
    () => filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null,
    [filtered, selectedId],
  );

  const handleDistrictFilterChange = (nextDistrict: string) => {
    setDistrictFilter(nextDistrict);
    setStatusFilter(nextDistrict !== "ALL" ? "ALL" : "BELUM_TERVERIFIKASI");
  };

  const handleStartReview = async () => {
    if (!selected) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const result = await mosquesApi.startReview(selected.id);
    if (!result.ok) {
      setErrorMessage(result.message ?? "Gagal memulai pemeriksaan berkas.");
      return;
    }
    setMosques((prev) =>
      prev.map((m) =>
        m.id === selected.id ? { ...m, verificationStatus: "DALAM_PEMERIKSAAN" } : m,
      ),
    );
    setSuccessMessage(`Pemeriksaan untuk ${selected.name} dimulai.`);
    notifyNotificationsChanged();
    router.refresh();
  };

  const handleRecommend = async (decision: "DIREKOMENDASIKAN" | "PERLU_REVISI") => {
    if (!selected) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    const trimmedNotes =
      notes.trim() ||
      (decision === "DIREKOMENDASIKAN"
        ? "Berkas lengkap dan sesuai untuk diteruskan ke Super Admin."
        : "");
    if (trimmedNotes.length < 5) {
      setErrorMessage(
        "Catatan pemeriksaan wajib diisi minimal 5 karakter sebelum mengembalikan revisi.",
      );
      return;
    }

    const result = await mosquesApi.submitRecommendation(selected.id, decision, trimmedNotes);
    if (!result.ok) {
      setErrorMessage(result.message ?? "Gagal menyimpan hasil pemeriksaan.");
      return;
    }

    setMosques((prev) =>
      prev.map((m) => (m.id === selected.id ? { ...m, verificationStatus: decision } : m)),
    );
    setSuccessMessage(
      decision === "DIREKOMENDASIKAN"
        ? `${selected.name} disetujui dan direkomendasikan ke Super Admin.`
        : `${selected.name} dikembalikan kepada pengurus untuk perbaikan.`,
    );
    setNotes("");
    notifyNotificationsChanged();
    router.refresh();
  };

  return (
    <div className="space-y-5">
      <VerificationsKpiCards kpis={kpis} />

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
        <VerificationListPanel
          mosques={filtered}
          districtOptions={districtOptions}
          selectedId={selected?.id ?? null}
          search={search}
          districtFilter={districtFilter}
          statusFilter={statusFilter}
          onSearchChange={setSearch}
          onDistrictFilterChange={handleDistrictFilterChange}
          onStatusFilterChange={setStatusFilter}
          onSelectMosque={(id) => {
            setSelectedId(id);
            setErrorMessage(null);
          }}
        />

        <VerificationDetailPanel
          selected={selected}
          userRole={userRole}
          activeTab={activeTab}
          notes={notes}
          isSubmitting={mosquesApi.isSubmitting}
          onTabChange={setActiveTab}
          onNotesChange={setNotes}
          onStartReview={() => void handleStartReview()}
          onRecommend={(decision) => void handleRecommend(decision)}
        />
      </div>
    </div>
  );
}