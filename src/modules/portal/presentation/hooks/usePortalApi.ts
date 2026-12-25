"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import type {
  PublicDashboardDTO,
  PublicDirectoryFilter,
  PublicMosqueDTO,
} from "@/modules/portal/domain/types/PortalTypes";
import { showErrorToast } from "@/shared-ui/components/Toast";

export function usePortalApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getDashboard = useCallback(async (): Promise<ApiCallResult<PublicDashboardDTO>> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/public/dashboard", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        const msg = json?.message || `Gagal memuat dashboard publik (HTTP ${res.status}).`;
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
  }, []);

  const getDirectory = useCallback(
    async (filter: PublicDirectoryFilter): Promise<ApiCallResult<readonly PublicMosqueDTO[]>> => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (filter.search?.trim()) params.set("search", filter.search.trim());
        if (filter.districtCode) params.set("districtCode", filter.districtCode);
        if (filter.type) params.set("type", filter.type);
        const qs = params.toString();
        const res = await fetch(qs ? `/api/public/directory?${qs}` : "/api/public/directory", {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat direktori masjid (HTTP ${res.status}).`;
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

  const getMosqueProfile = useCallback(
    async (ltmnuCode: string): Promise<ApiCallResult<PublicMosqueProfileResponseDTO>> => {
      setLoading(true);
      setError(null);
      try {
        const encodedCode = encodeURIComponent(ltmnuCode.trim());
        const res = await fetch(`/api/public/mosques/${encodedCode}`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memuat profil masjid (HTTP ${res.status}).`;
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

  const getPublicDocumentBlob = useCallback(
    async (documentId: string): Promise<ApiCallResult<Blob>> => {
      setLoading(true);
      setError(null);
      try {
        const encodedId = encodeURIComponent(documentId.trim());
        const res = await fetch(`/api/public/documents/${encodedId}`, {
          method: "GET",
        });
        if (!res.ok) {
          const json = await res.json().catch(() => null);
          const msg =
            json?.message || json?.error || `Gagal memuat dokumen publik (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        const blob = await res.blob();
        return { ok: true, status: res.status, data: blob };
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

  const buildPublicDocumentUrl = useCallback((documentId: string): string => {
    return `/api/public/documents/${encodeURIComponent(documentId.trim())}`;
  }, []);

  const buildExportCsvUrl = useCallback((filter: PublicDirectoryFilter): string => {
    const params = new URLSearchParams();
    if (filter.search?.trim()) params.set("search", filter.search.trim());
    if (filter.districtCode) params.set("districtCode", filter.districtCode);
    if (filter.type) params.set("type", filter.type);
    const qs = params.toString();
    return qs ? `/api/public/export?${qs}` : "/api/public/export";
  }, []);

  return {
    loading,
    error,
    getDashboard,
    getDirectory,
    getMosqueProfile,
    getPublicDocumentBlob,
    buildPublicDocumentUrl,
    buildExportCsvUrl,
  };
}
