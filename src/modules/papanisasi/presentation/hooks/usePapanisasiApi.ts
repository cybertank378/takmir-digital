"use client";

import { useCallback, useState } from "react";
import { apiRequest } from "@/libs/apiFetch";
import type { PapanisasiStatus } from "@/libs/enums";
import type { PapanisasiReviewDecision } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type {
  PaginatedPapanisasisResponseDTO,
  PapanisasiResponseDTO,
} from "@/modules/papanisasi/domain/dto/PapanisasiResponseDTO";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export interface EligiblePapanisasiMosqueDTO {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly districtName?: string;
}

export interface FetchPapanisasisParams {
  readonly page?: number;
  readonly limit?: number;
  readonly search?: string;
  readonly status?: PapanisasiStatus;
}

export interface SubmitPapanisasiFormPayload {
  readonly mosqueId: string;
  readonly positionDescription: string;
  readonly files: readonly File[];
}

export interface ReviewPapanisasiPayload {
  readonly decision: PapanisasiReviewDecision;
  readonly reviewNotes?: string;
}

export function usePapanisasiApi() {
  const [items, setItems] = useState<readonly PapanisasiResponseDTO[]>([]);
  const [eligibleMosques, setEligibleMosques] = useState<readonly EligiblePapanisasiMosqueDTO[]>(
    [],
  );
  const [selected, setSelected] = useState<PapanisasiResponseDTO | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMosques, setIsLoadingMosques] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => setError(null), []);
  const resetSelected = useCallback(() => setSelected(null), []);

  const fetchEligibleMosques = useCallback(async () => {
    setIsLoadingMosques(true);
    const res = await apiRequest<
      readonly {
        readonly id: string;
        readonly ltmnuCode: string;
        readonly name: string;
        readonly districtName?: string;
      }[]
    >("/api/mosques?verificationStatus=TERVERIFIKASI&limit=100", { method: "GET" });
    setIsLoadingMosques(false);

    if (!res.ok) {
      setError(res.message);
      return [];
    }

    const raw = res.data;
    const list: readonly EligiblePapanisasiMosqueDTO[] = Array.isArray(raw)
      ? raw
      : Array.isArray((raw as unknown as { items?: EligiblePapanisasiMosqueDTO[] })?.items)
        ? ((raw as unknown as { items: EligiblePapanisasiMosqueDTO[] }).items ?? [])
        : [];
    setEligibleMosques(list);
    return list;
  }, []);

  const fetchPapanisasis = useCallback(async (params: FetchPapanisasisParams = {}) => {
    setIsLoading(true);
    setError(null);
    const searchParams = new URLSearchParams();
    if (params.page) searchParams.set("page", String(params.page));
    if (params.limit) searchParams.set("limit", String(params.limit));
    if (params.search?.trim()) searchParams.set("search", params.search.trim());
    if (params.status) searchParams.set("status", params.status);

    const qs = searchParams.toString();
    const res = await apiRequest<PaginatedPapanisasisResponseDTO>(
      `/api/papanisasi${qs ? `?${qs}` : ""}`,
      { method: "GET" },
    );
    setIsLoading(false);

    if (!res.ok) {
      setError(res.message);
      return null;
    }

    setItems(res.data.items);
    setPagination({
      page: res.data.page,
      limit: res.data.limit,
      total: res.data.total,
      totalPages: res.data.totalPages,
    });
    return res.data;
  }, []);

  const fetchPapanisasiById = useCallback(async (id: string) => {
    setIsLoading(true);
    setError(null);
    const res = await apiRequest<PapanisasiResponseDTO>(
      `/api/papanisasi/${encodeURIComponent(id)}`,
      { method: "GET" },
    );
    setIsLoading(false);

    if (!res.ok) {
      setError(res.message);
      return null;
    }

    setSelected(res.data);
    return res.data;
  }, []);

  const submitPapanisasi = useCallback(async (payload: SubmitPapanisasiFormPayload) => {
    setIsSubmitting(true);
    setError(null);

    const formData = new FormData();
    formData.append("mosqueId", payload.mosqueId);
    formData.append("positionDescription", payload.positionDescription);
    for (const file of payload.files) {
      formData.append("files", file);
    }

    const res = await apiRequest<PapanisasiResponseDTO>("/api/papanisasi", {
      method: "POST",
      body: formData,
    });
    setIsSubmitting(false);

    if (!res.ok) {
      setError(res.message);
      showErrorToast(res.message);
      return null;
    }

    showSuccessToast("Pengajuan papanisasi berhasil dikirim ke Super Admin.");
    notifyNotificationsChanged();
    return res.data;
  }, []);

  const reviewPapanisasi = useCallback(
    async (id: string, payload: ReviewPapanisasiPayload) => {
      setIsSubmitting(true);
      setError(null);

      const res = await apiRequest<PapanisasiResponseDTO>(
        `/api/papanisasi/${encodeURIComponent(id)}/review`,
        {
          method: "PATCH",
          body: JSON.stringify(payload),
        },
      );
      setIsSubmitting(false);

      if (!res.ok) {
        setError(res.message);
        showErrorToast(res.message);
        return null;
      }

      const label =
        payload.decision === "DISETUJUI"
          ? "Pengajuan papanisasi disetujui."
          : payload.decision === "PERLU_REVISI"
            ? "Pengajuan papanisasi dikembalikan untuk revisi."
            : "Pengajuan papanisasi ditolak.";
      showSuccessToast(label);
      notifyNotificationsChanged();
      setSelected(res.data);
      return res.data;
    },
    [],
  );

  return {
    items,
    eligibleMosques,
    selected,
    pagination,
    isLoading,
    isLoadingMosques,
    isSubmitting,
    error,
    clearError,
    resetSelected,
    fetchEligibleMosques,
    fetchPapanisasis,
    fetchPapanisasiById,
    submitPapanisasi,
    reviewPapanisasi,
  };
}
