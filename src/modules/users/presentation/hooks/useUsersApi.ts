"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type { AccountDashboardStats, PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export function useUsersApi() {
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listUsers = useCallback(
    async (
      search: string,
      role: string,
    ): Promise<
      ApiCallResult<{
        readonly stats: AccountDashboardStats;
        readonly users: readonly PublicUserDTO[];
      }>
    > => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (role) params.set("role", role);
        const res = await fetch(`/api/users?${params.toString()}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat daftar pengguna (HTTP ${res.status}).`;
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

  const createUser = useCallback(
    async (payload: {
      readonly name: string;
      readonly email: string;
      readonly username: string;
      readonly phone: string | null;
      readonly password: string;
      readonly role: string;
      readonly status: string;
      readonly mosqueId: string | null;
    }): Promise<ApiCallResult<PublicUserDTO>> => {
      setIsCreating(true);
      setError(null);
      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menambahkan akun (HTTP ${res.status}).`;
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
        showSuccessToast("Akun pengguna berhasil ditambahkan.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsCreating(false);
      }
    },
    [],
  );

  const updateUser = useCallback(
    async (
      userId: string,
      payload: {
        readonly name: string;
        readonly phone: string | null;
        readonly password?: string;
        readonly role: string;
        readonly status: string;
        readonly mosqueId: string | null;
      },
    ): Promise<ApiCallResult<PublicUserDTO>> => {
      setIsUpdating(true);
      setError(null);
      try {
        const res = await fetch(`/api/users/${userId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memperbarui akun (HTTP ${res.status}).`;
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
        showSuccessToast("Data akun berhasil diperbarui.");
        return { ok: true, status: res.status, data: json.data };
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: 0, message: msg };
      } finally {
        setIsUpdating(false);
      }
    },
    [],
  );

  return {
    loading,
    isCreating,
    isUpdating,
    error,
    listUsers,
    createUser,
    updateUser,
  };
}
