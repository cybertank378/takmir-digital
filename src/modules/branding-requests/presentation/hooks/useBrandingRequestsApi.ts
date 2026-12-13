"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import { getBrandingRequestLabel } from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export function useBrandingRequestsApi() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submitRequest = useCallback(
    async (payload: {
      readonly mosqueId: string;
      readonly type: DomainBrandingRequestType;
    }): Promise<ApiCallResult<BrandingRequestDTO>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/branding-requests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengirim pengajuan (HTTP ${res.status}).`;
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
        showSuccessToast(`Pengajuan ${getBrandingRequestLabel(payload.type)} berhasil dikirim.`);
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
    isSubmitting,
    error,
    submitRequest,
  };
}
