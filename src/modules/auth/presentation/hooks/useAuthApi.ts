"use client";

import { useCallback, useState } from "react";
import type { ApiCallResult } from "@/libs/apiFetch";
import type { UserRole } from "@/libs/enums";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

export interface DistrictOption {
  readonly code: string;
  readonly name: string;
  readonly subDistricts: readonly {
    readonly code: string;
    readonly name: string;
  }[];
}

export interface RegisterPayload {
  readonly managerName: string;
  readonly email: string;
  readonly phone: string;
  readonly username: string;
  readonly password: string;
  readonly worshipPlaceType: "MASJID" | "MUSHOLLA";
  readonly mosqueName: string;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
}

export function useAuthApi() {
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = useCallback(
    async (
      identifier: string,
      password: string,
    ): Promise<ApiCallResult<{ readonly role: UserRole }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal masuk (HTTP ${res.status}).`;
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
        showSuccessToast("Berhasil masuk ke TakmirDigital.");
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

  const logout = useCallback(async (): Promise<ApiCallResult<{ readonly ok?: boolean }>> => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/logout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        const msg = json?.message || `Gagal keluar (HTTP ${res.status}).`;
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
      setIsSubmitting(false);
    }
  }, []);

  const getRegions = useCallback(async (): Promise<ApiCallResult<readonly DistrictOption[]>> => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/regions", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.ok) {
        const msg = json?.message || `Gagal memuat data wilayah (HTTP ${res.status}).`;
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

  const register = useCallback(
    async (payload: RegisterPayload): Promise<ApiCallResult<{ readonly email: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mendaftarkan akun (HTTP ${res.status}).`;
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
        showSuccessToast("Pendaftaran berhasil. Silakan cek email untuk kode OTP.");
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

  const verifyEmail = useCallback(
    async (email: string, otp: string): Promise<ApiCallResult<{ readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/verify-email", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal memverifikasi OTP (HTTP ${res.status}).`;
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
        showSuccessToast("Email berhasil diverifikasi.");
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

  const forgotPassword = useCallback(
    async (email: string): Promise<ApiCallResult<{ readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengirim OTP reset (HTTP ${res.status}).`;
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
        showSuccessToast("Permintaan reset kata sandi diproses.");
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

  const resetPassword = useCallback(
    async (payload: {
      readonly email: string;
      readonly otp: string;
      readonly newPassword: string;
      readonly confirmPassword: string;
    }): Promise<ApiCallResult<{ readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/reset-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mereset kata sandi (HTTP ${res.status}).`;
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
        showSuccessToast("Kata sandi berhasil diperbarui.");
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

  const changePassword = useCallback(
    async (payload: {
      readonly currentPassword: string;
      readonly newPassword: string;
      readonly confirmPassword: string;
    }): Promise<ApiCallResult<{ readonly message: string }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/change-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal mengubah kata sandi (HTTP ${res.status}).`;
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
        showSuccessToast("Kata sandi berhasil diubah.");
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

  const devQuickLogin = useCallback(
    async (role: UserRole): Promise<ApiCallResult<{ readonly role: UserRole }>> => {
      setIsSubmitting(true);
      setError(null);
      try {
        const res = await fetch("/api/auth/dev-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role }),
        });
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.ok) {
          const msg = json?.message || `Gagal login cepat dev (HTTP ${res.status}).`;
          setError(msg);
          showErrorToast(msg);
          return { ok: false, status: res.status, code: json?.code, message: msg };
        }
        showSuccessToast("Berhasil masuk (Mode Development).");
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
    isSubmitting,
    error,
    login,
    devQuickLogin,
    logout,
    getRegions,
    register,
    verifyEmail,
    forgotPassword,
    resetPassword,
    changePassword,
  };
}
