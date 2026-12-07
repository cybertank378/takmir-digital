"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type {
  FacilityDTO,
  FacilitySummaryDTO,
} from "@/modules/facilities/domain/types/FacilityTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export function useFacilitiesApi() {
  const [loading, setLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listFacilities = useCallback(
    async (
      mosqueId: string,
    ): Promise<
      ApiCallResult<{
        readonly summary: FacilitySummaryDTO;
        readonly items: readonly FacilityDTO[];
      }>
    > => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/facilities?mosqueId=${mosqueId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat data fasilitas (HTTP ${res.status}).`;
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

  const initializeDefaults = useCallback(
    async (mosqueId: string): Promise<ApiCallResult<{ readonly insertedCount: number }>> => {
      setIsInitializing(true);
      setError(null);
      try {
        const res = await fetch("/api/facilities/initialize", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mosqueId }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal inisialisasi fasilitas (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Daftar fasilitas standar berhasil diinisialisasi.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsInitializing(false);
      }
    },
    [],
  );

  const upsertFacility = useCallback(
    async (
      editingId: string | null,
      payload: {
        readonly mosqueId: string;
        readonly category: string;
        readonly name: string;
        readonly unit: string;
        readonly qty: number;
        readonly condition: string | null;
        readonly notes: string | null;
      },
    ): Promise<ApiCallResult<FacilityDTO>> => {
      setIsSaving(true);
      setError(null);
      try {
        const endpoint = editingId ? `/api/facilities/${editingId}` : "/api/facilities";
        const method = editingId ? "PATCH" : "POST";
        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menyimpan fasilitas (HTTP ${res.status}).`;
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
          editingId
            ? "Data fasilitas berhasil diperbarui."
            : "Fasilitas baru berhasil ditambahkan.",
        );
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

  const deleteFacility = useCallback(
    async (facilityId: string): Promise<ApiCallResult<{ readonly ok?: boolean }>> => {
      setIsDeleting(true);
      setError(null);
      try {
        const res = await fetch(`/api/facilities/${facilityId}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menghapus fasilitas (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Fasilitas berhasil dihapus.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsDeleting(false);
      }
    },
    [],
  );

  return {
    loading,
    isInitializing,
    isSaving,
    isDeleting,
    error,
    listFacilities,
    initializeDefaults,
    upsertFacility,
    deleteFacility,
  };
}
