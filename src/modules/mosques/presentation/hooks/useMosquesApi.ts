"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type {
  PaginatedRegistrationsDTO,
  RegistrationListFilters,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type {
  DomainDocumentCategory,
  MosqueDocumentDTO,
  MosqueProfileDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export interface EligibleMosqueDTO {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly districtName?: string;
}

interface MosqueListItemRaw {
  readonly id: string;
  readonly ltmnuCode: string;
  readonly name: string;
  readonly publicationStatus?: string;
  readonly district?: { readonly name?: string };
}

type MosqueListPayload =
  | readonly MosqueListItemRaw[]
  | { readonly items?: readonly MosqueListItemRaw[] };

export function useMosquesApi() {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitForVerification = useCallback(
    async (mosqueId: string): Promise<ApiCallResult<{ readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/submit-verification`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengajukan verifikasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Pengajuan verifikasi masjid berhasil dikirim.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const saveProfileStep = useCallback(
    async (mosqueId: string, payloadBody: unknown): Promise<ApiCallResult<MosqueProfileDTO>> => {
      setIsSaving(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/profile`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payloadBody),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menyimpan profil masjid (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast("Perubahan profil masjid berhasil disimpan.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSaving(false);
      }
    },
    [],
  );

  const uploadDocument = useCallback(
    async (
      mosqueId: string,
      category: DomainDocumentCategory,
      file: File,
    ): Promise<ApiCallResult<MosqueDocumentDTO>> => {
      setIsUploading(true);
      setError(null);
      try {
        const formData = new FormData();
        formData.append("category", category);
        formData.append("file", file);
        const res = await fetch(`/api/mosques/${mosqueId}/documents`, {
          method: "POST",
          body: formData,
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengunggah dokumen (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast("Dokumen masjid berhasil diunggah.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsUploading(false);
      }
    },
    [],
  );

  const startReview = useCallback(
    async (mosqueId: string): Promise<ApiCallResult<{ readonly status: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/review`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memulai pemeriksaan (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Pemeriksaan berkas masjid dimulai.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const submitRecommendation = useCallback(
    async (
      mosqueId: string,
      decision: "DIREKOMENDASIKAN" | "PERLU_REVISI",
      notes: string,
    ): Promise<ApiCallResult<{ readonly status: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/recommend`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, notes }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengirim rekomendasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast("Rekomendasi verifikasi berhasil disimpan.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const listRegistrations = useCallback(
    async (params: RegistrationListFilters): Promise<ApiCallResult<PaginatedRegistrationsDTO>> => {
      setLoading(true);
      setError(null);
      try {
        const searchParams = new URLSearchParams();
        if (params.search?.trim()) {
          searchParams.set("search", params.search.trim());
        }
        if (params.status) {
          searchParams.set("status", params.status);
        }
        if (params.page) {
          searchParams.set("page", String(params.page));
        }
        if (params.pageSize) {
          searchParams.set("pageSize", String(params.pageSize));
        }
        const query = searchParams.toString();
        const res = await fetch(`/api/mosques/registrations${query ? `?${query}` : ""}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat daftar registrasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const decideRegistration = useCallback(
    async (
      userId: string,
      decision: "AKTIF" | "DITOLAK",
      notes: string,
    ): Promise<ApiCallResult<{ readonly id: string; readonly status: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/mosques/registrations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId, decision, notes }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memproses registrasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast(
          decision === "AKTIF" ? "Pendaftaran akun disetujui." : "Pendaftaran akun ditolak.",
        );
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const superAdminApprove = useCallback(
    async (
      mosqueId: string,
      decision: "TERVERIFIKASI" | "PERLU_REVISI" | "DITOLAK",
      notes: string,
    ): Promise<ApiCallResult<{ readonly status: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/approve`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, notes }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memproses keputusan (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast("Keputusan verifikasi Super Admin berhasil disimpan.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const superAdminDecidePublication = useCallback(
    async (
      mosqueId: string,
      decision: "DISETUJUI" | "DITOLAK",
      notes: string,
    ): Promise<ApiCallResult<{ readonly publicationStatus: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/publication`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ decision, notes }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memproses publikasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
            fieldErrors: json?.fieldErrors,
          };
        }
        showSuccessToast("Keputusan publikasi masjid berhasil disimpan.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  const requestPublication = useCallback(
    async (
      mosqueId: string,
    ): Promise<ApiCallResult<{ readonly publicationStatus: string; readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch(`/api/mosques/${mosqueId}/request-publication`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengajukan izin publikasi (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Pengajuan izin publikasi berhasil dikirim ke Super Admin.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsSubmitting(false);
      }
    },
    [],
  );

  return {
    loading,
    isSaving,
    isUploading,
    isSubmitting,
    error,
    submitForVerification,
    requestPublication,
    saveProfileStep,
    uploadDocument,
    startReview,
    submitRecommendation,
    listRegistrations,
    decideRegistration,
    superAdminApprove,
    superAdminDecidePublication,
  };
}
