"use client";

import { KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import {
  getPasswordValidationErrors,
  PASSWORD_POLICY_HINT,
} from "@/modules/users/domain/value-objects/PlainPassword";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import Button from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export function ResetPasswordForm() {
  const authApi = useAuthApi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const passwordErrors = getPasswordValidationErrors(newPassword, "Password baru");
    if (passwordErrors.length > 0) {
      setErrorMessage(passwordErrors.join(". "));
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await authApi.resetPassword({
        email,
        otp,
        newPassword,
        confirmPassword,
      });

      if (!result.ok) {
        setErrorMessage(result.message ?? "Reset password gagal.");
        return;
      }

      setSuccessMessage(result.data.message ?? "Password berhasil diperbarui. Silakan login.");
      setTimeout(() => router.push(APP_ROUTES.LOGIN), 1200);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="reset"
      title="Atur Ulang Password"
      subtitle={`Masukkan kode OTP 6 digit dan tetapkan password baru (${PASSWORD_POLICY_HINT}).`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {errorMessage ? (
          <div
            role="alert"
            className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
          >
            {errorMessage}
          </div>
        ) : null}

        {successMessage ? (
          <div className="rounded-lg border border-[#16734f]/30 bg-[#eaf5ef] px-4 py-3 text-sm text-[#16734f]">
            {successMessage}
          </div>
        ) : null}

        <TextField
          label="Email Terdaftar"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <TextField
          label="Kode OTP (6 Digit)"
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <TextField
          label="Password Baru"
          type="password"
          required
          enablePasswordToggle
          placeholder={PASSWORD_POLICY_HINT}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <TextField
          label="Konfirmasi Password Baru"
          type="password"
          required
          enablePasswordToggle
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <Button type="submit" loading={isSubmitting} leftIcon={KeyRound} fullWidth>
          Simpan Password Baru
        </Button>
      </form>
    </AuthShellCard>
  );
}
