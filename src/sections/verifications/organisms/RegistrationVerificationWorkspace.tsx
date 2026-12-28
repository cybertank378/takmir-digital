"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  PaginatedRegistrationsDTO,
  PendingRegistrationDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";
import { VerificationsHeroView } from "@/sections/verifications/molecules/VerificationsHeroView";
import { RegistrationInspectModal } from "@/sections/verifications/organisms/RegistrationInspectModal";
import { RegistrationQueueCard } from "@/sections/verifications/organisms/RegistrationQueueCard";

interface RegistrationVerificationWorkspaceProps {
  readonly initialData: PaginatedRegistrationsDTO;
}

export function RegistrationVerificationWorkspace({
  initialData,
}: RegistrationVerificationWorkspaceProps) {
  const { listRegistrations, decideRegistration } = useMosquesApi();
  const router = useRouter();

  const [data, setData] = useState<PaginatedRegistrationsDTO>(initialData);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(initialData.page);
  const [pageSize, setPageSize] = useState(initialData.pageSize);
  const [isLoadingList, setIsLoadingList] = useState(false);

  const isFirstRender = useRef(true);

  const [selected, setSelected] = useState<PendingRegistrationDTO | null>(null);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<"AKTIF" | "DITOLAK" | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchRegistrations = useCallback(
    async (params: {
      readonly search: string;
      readonly status: string;
      readonly page: number;
      readonly pageSize: number;
    }) => {
      setIsLoadingList(true);
      setErrorMessage(null);
      try {
        const result = await listRegistrations(params);
        if (result.ok) {
          setData(result.data);
        } else {
          setErrorMessage(result.message ?? "Gagal memuat daftar pendaftaran.");
        }
      } finally {
        setIsLoadingList(false);
      }
    },
    [listRegistrations],
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (
        debouncedSearch === "" &&
        statusFilter === "ALL" &&
        page === initialData.page &&
        pageSize === initialData.pageSize
      ) {
        return;
      }
    }

    void fetchRegistrations({
      search: debouncedSearch,
      status: statusFilter,
      page,
      pageSize,
    });
  }, [
    debouncedSearch,
    statusFilter,
    page,
    pageSize,
    initialData.page,
    initialData.pageSize,
    fetchRegistrations,
  ]);

  const openInspectModal = (item: PendingRegistrationDTO) => {
    setSelected(item);
    setNotes("");
    setPendingDecision(null);
    setErrorMessage(null);
  };

  const closeInspectModal = () => {
    setSelected(null);
    setNotes("");
    setPendingDecision(null);
  };

  const handleRequestDecision = (decision: "AKTIF" | "DITOLAK") => {
    setErrorMessage(null);
    if (!selected) return;
    if (notes.trim().length < 5) {
      setErrorMessage(
        "Catatan verifikasi wajib diisi minimal 5 karakter sebelum mengambil keputusan.",
      );
      return;
    }
    setPendingDecision(decision);
  };

  const handleConfirmDecision = async () => {
    if (!selected || !pendingDecision) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await decideRegistration(selected.userId, pendingDecision, notes.trim());
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal memproses keputusan pendaftaran.");
        setPendingDecision(null);
        return;
      }

      const decidedName = selected.name;
      const decisionLabel = pendingDecision === "AKTIF" ? "disetujui dan diaktifkan" : "ditolak";
      setSuccessMessage(`Akun pengurus "${decidedName}" berhasil ${decisionLabel}.`);
      closeInspectModal();
      notifyNotificationsChanged();

      await fetchRegistrations({
        search: debouncedSearch,
        status: statusFilter,
        page,
        pageSize,
      });
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <VerificationsHeroView
        total={data.stats.total}
        waiting={data.stats.waiting}
        active={data.stats.active}
        rejected={data.stats.rejected}
      />

      {successMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-[#16734f]/30 bg-[#eaf5ef] px-4 py-3 text-sm font-medium text-[#16734f]"
        >
          {successMessage}
        </div>
      ) : null}

      {errorMessage && !selected ? (
        <div
          role="alert"
          className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
        >
          {errorMessage}
        </div>
      ) : null}

      <RegistrationQueueCard
        data={data}
        search={search}
        statusFilter={statusFilter}
        isLoadingList={isLoadingList}
        onSearchChange={setSearch}
        onStatusFilterChange={(value) => {
          setStatusFilter(value);
          setPage(1);
        }}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onPageChange={setPage}
        onInspectItem={openInspectModal}
      />

      <RegistrationInspectModal
        selected={selected}
        notes={notes}
        errorMessage={errorMessage}
        isSubmitting={isSubmitting}
        pendingDecision={pendingDecision}
        onClose={closeInspectModal}
        onNotesChange={setNotes}
        onRequestDecision={handleRequestDecision}
        onCancelConfirm={() => setPendingDecision(null)}
        onConfirmDecision={() => void handleConfirmDecision()}
      />
    </div>
  );
}
