"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type {
  AccountDashboardStats,
  PublicUserDTO,
  UsersPaginationMeta,
} from "@/modules/users/domain/types/UserTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export interface CreateUserPayload {
  readonly name: string;
  readonly email: string;
  readonly username: string;
  readonly phone: string | null;
  readonly password: string;
  readonly role: string;
  readonly status: string;
  readonly mosqueId: string | null;
  readonly districtCode: string | null;
}

export interface UpdateUserPayload {
  readonly name: string;
  readonly phone: string | null;
  readonly password?: string;
  readonly role: string;
  readonly status: string;
  readonly mosqueId: string | null;
  readonly districtCode: string | null;
}

export interface DeleteUserResponse {
  readonly deleted: boolean;
  readonly id: string;
}

export interface DashboardUsersData {
  readonly stats: AccountDashboardStats;
  readonly users: readonly PublicUserDTO[];
  readonly pagination: UsersPaginationMeta;
}

function extractDashboardPayload(json: unknown): DashboardUsersData | undefined {
  if (!json || typeof json !== "object") {
    return undefined;
  }
  const record = json as {
    readonly data?: {
      readonly stats?: unknown;
      readonly users?: unknown;
      readonly pagination?: unknown;
    };
    readonly stats?: unknown;
    readonly users?: unknown;
    readonly pagination?: unknown;
  };

  const candidate = record.data && typeof record.data === "object" ? record.data : record;

  if (candidate.stats && typeof candidate.stats === "object" && Array.isArray(candidate.users)) {
    const users = candidate.users as readonly PublicUserDTO[];
    const rawPagination =
      candidate.pagination && typeof candidate.pagination === "object"
        ? (candidate.pagination as Partial<UsersPaginationMeta>)
        : undefined;
    const total = typeof rawPagination?.total === "number" ? rawPagination.total : users.length;
    const limit = typeof rawPagination?.limit === "number" ? rawPagination.limit : 10;
    const page = typeof rawPagination?.page === "number" ? rawPagination.page : 1;
    const totalPages =
      typeof rawPagination?.totalPages === "number"
        ? rawPagination.totalPages
        : Math.max(1, Math.ceil(total / limit));

    return {
      stats: candidate.stats as AccountDashboardStats,
      users,
      pagination: { page, limit, total, totalPages },
    };
  }

  return undefined;
}

function extractUserData(json: unknown): PublicUserDTO | undefined {
  if (!json || typeof json !== "object") {
    return undefined;
  }
  const record = json as { readonly data?: unknown; readonly user?: unknown };
  if (record.data && typeof record.data === "object") {
    return record.data as PublicUserDTO;
  }
  if (record.user && typeof record.user === "object") {
    return record.user as PublicUserDTO;
  }
  return undefined;
}

function extractErrorMessage(json: unknown, fallback: string): string {
  if (!json || typeof json !== "object") {
    return fallback;
  }
  const record = json as { readonly message?: unknown; readonly error?: unknown };
  if (typeof record.message === "string" && record.message.trim().length > 0) {
    return record.message;
  }
  if (typeof record.error === "string" && record.error.trim().length > 0) {
    return record.error;
  }
  return fallback;
}

export function useUsersApi() {
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const listUsers = useCallback(
    async (
      search: string,
      role: string,
      page = 1,
      limit = 10,
    ): Promise<ApiCallResult<DashboardUsersData>> => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (search.trim()) params.set("search", search.trim());
        if (role) params.set("role", role);
        params.set("page", String(Math.max(1, Math.floor(page))));
        params.set("limit", String(Math.min(100, Math.max(1, Math.floor(limit)))));
        const queryString = params.toString();
        const url = queryString ? `/api/users?${queryString}` : "/api/users";

        const res = await fetch(url, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        const dashboardData = extractDashboardPayload(json);
        const isSuccess = res.ok && json?.ok !== false && Boolean(dashboardData);

        if (!isSuccess || !dashboardData) {
          const msg = extractErrorMessage(
            json,
            `Gagal memuat daftar pengguna (HTTP ${res.status}).`,
          );
          setError(msg);
          showErrorToast(msg);
          return {
            ok: false,
            status: res.status,
            code: json?.code,
            message: msg,
          };
        }

        return {
          ok: true,
          status: res.status,
          data: dashboardData,
        };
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
    async (payload: CreateUserPayload): Promise<ApiCallResult<PublicUserDTO>> => {
      setIsCreating(true);
      setError(null);
      try {
        const res = await fetch("/api/users", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        const userData = extractUserData(json);
        const isSuccess = res.ok && json?.ok !== false && Boolean(userData);

        if (!isSuccess || !userData) {
          const msg = extractErrorMessage(json, `Gagal menambahkan akun (HTTP ${res.status}).`);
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
        return { ok: true, status: res.status, data: userData };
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
    async (userId: string, payload: UpdateUserPayload): Promise<ApiCallResult<PublicUserDTO>> => {
      setIsUpdating(true);
      setError(null);
      try {
        const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        const userData = extractUserData(json);
        const isSuccess = res.ok && json?.ok !== false && Boolean(userData);

        if (!isSuccess || !userData) {
          const msg = extractErrorMessage(json, `Gagal memperbarui akun (HTTP ${res.status}).`);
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
        return { ok: true, status: res.status, data: userData };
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

  const deleteUser = useCallback(
    async (userId: string): Promise<ApiCallResult<DeleteUserResponse>> => {
      setIsDeleting(true);
      setError(null);
      try {
        const res = await fetch(`/api/users/${encodeURIComponent(userId)}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
        });
        const json = await res.json().catch(() => null);
        const isSuccess = res.ok && json?.ok !== false;

        if (!isSuccess) {
          const msg = extractErrorMessage(json, `Gagal menghapus akun (HTTP ${res.status}).`);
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

        showSuccessToast("Akun pengguna berhasil dihapus.");
        return {
          ok: true,
          status: res.status,
          data: {
            deleted: true,
            id: typeof json?.id === "string" ? json.id : userId,
          },
        };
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
    isCreating,
    isUpdating,
    isDeleting,
    error,
    listUsers,
    createUser,
    updateUser,
    deleteUser,
  };
}
