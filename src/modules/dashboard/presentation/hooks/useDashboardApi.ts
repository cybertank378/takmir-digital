"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type { AdminDashboardStatsDTO } from "@/modules/dashboard/domain/types/AdminDashboardTypes";
import { showErrorToast } from "@/shared-ui/components/Toast";

export function useDashboardApi() {
  const [stats, setStats] = useState<AdminDashboardStatsDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAdminStats = useCallback(async (): Promise<ApiCallResult<AdminDashboardStatsDTO>> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/dashboard/admin", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        const msg = json?.message || `Gagal memuat statistik dashboard (HTTP ${res.status}).`;
        setError(msg);
        showErrorToast(msg);
        return { ok: false, status: res.status, code: json?.code, message: msg };
      }
      setStats(json.data);
      return { ok: true, status: res.status, data: json.data };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan jaringan.";
      setError(msg);
      showErrorToast(msg);
      return { ok: false, status: 0, message: msg };
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    stats,
    loading,
    error,
    getAdminStats,
  };
}
