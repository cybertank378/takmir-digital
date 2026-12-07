"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type { TakmirDTO, TakmirNuAmanahDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export function useTakmirsApi() {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listTakmirs = useCallback(
    async (mosqueId: string): Promise<ApiCallResult<readonly TakmirDTO[]>> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/takmirs?mosqueId=${mosqueId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat daftar takmir (HTTP ${res.status}).`;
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

  const listNuAmanah = useCallback(
    async (mosqueId: string): Promise<ApiCallResult<readonly TakmirNuAmanahDTO[]>> => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/takmirs/nu-amanah?mosqueId=${mosqueId}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat daftar amanah NU (HTTP ${res.status}).`;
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

  const upsertTakmir = useCallback(
    async (
      editingId: string | null,
      payload: Record<string, unknown>,
    ): Promise<ApiCallResult<TakmirDTO>> => {
      setIsSaving(true);
      setError(null);
      try {
        const endpoint = editingId ? `/api/takmirs/${editingId}` : "/api/takmirs";
        const method = editingId ? "PATCH" : "POST";
        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menyimpan data takmir (HTTP ${res.status}).`;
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
          editingId ? "Data takmir berhasil diperbarui." : "Pengurus takmir berhasil ditambahkan.",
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

  const toggleStatus = useCallback(async (takmirId: string): Promise<ApiCallResult<TakmirDTO>> => {
    setIsUpdating(true);
    setError(null);
    try {
      const res = await fetch(`/api/takmirs/${takmirId}/toggle-status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        const msg = json?.message || `Gagal mengubah status takmir (HTTP ${res.status}).`;
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: res.status, code: json?.code, message: msg };
      }
      showSuccessToast("Status aktif takmir berhasil diperbarui.");
      return { ok: true, status: res.status, data: json.data };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
      setError(msg);
      showErrorToast(msg);
      return { ok: false, status: 0, message: msg };
    } finally {
      setIsUpdating(false);
    }
  }, []);

  const softDeleteTakmir = useCallback(
    async (takmirId: string): Promise<ApiCallResult<{ readonly ok?: boolean }>> => {
      setIsDeleting(true);
      setError(null);
      try {
        const res = await fetch(`/api/takmirs/${takmirId}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menghapus data takmir (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Data takmir berhasil dihapus.");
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

  const addNuAmanah = useCallback(
    async (payload: Record<string, unknown>): Promise<ApiCallResult<TakmirNuAmanahDTO>> => {
      setIsSaving(true);
      setError(null);
      try {
        const res = await fetch("/api/takmirs/nu-amanah", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menambah amanah NU (HTTP ${res.status}).`;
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
        showSuccessToast("Data amanah NU berhasil ditambahkan.");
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

  const deleteNuAmanah = useCallback(
    async (amanahId: string): Promise<ApiCallResult<{ readonly ok?: boolean }>> => {
      setIsDeleting(true);
      setError(null);
      try {
        const res = await fetch(`/api/takmirs/nu-amanah/${amanahId}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menghapus amanah NU (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Data amanah NU berhasil dihapus.");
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
    isSaving,
    isUpdating,
    isDeleting,
    error,
    listTakmirs,
    listNuAmanah,
    upsertTakmir,
    toggleStatus,
    softDeleteTakmir,
    addNuAmanah,
    deleteNuAmanah,
  };
}
