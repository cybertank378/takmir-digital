"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export interface SaveActivitySectionPayload {
  readonly mosqueId: string;
  readonly sectionCode: string;
  readonly answers: readonly {
    readonly questionCode: string;
    readonly answer: boolean;
    readonly notes: string | null;
  }[];
}

export function useActivitiesApi() {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const saveSection = useCallback(
    async (
      payload: SaveActivitySectionPayload,
    ): Promise<ApiCallResult<{ readonly ok?: boolean }>> => {
      setIsSaving(true);
      setError(null);
      try {
        const res = await fetch("/api/activities", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);

        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal menyimpan jawaban kegiatan (HTTP ${res.status}).`;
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

        showSuccessToast("Jawaban kegiatan berhasil disimpan.");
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

  return {
    isSaving,
    error,
    saveSection,
  };
}
