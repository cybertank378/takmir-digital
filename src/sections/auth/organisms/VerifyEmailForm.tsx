"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import Button from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export function VerifyEmailForm() {
  const authApi = useAuthApi();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const result = await authApi.verifyEmail(email, otp);
      if (!result.ok) {
        setErrorMessage(result.message ?? "Verifikasi OTP gagal.");
        return;
      }

      setSuccessMessage(result.data.message ?? "Email berhasil diverifikasi. Silakan login.");
      setTimeout(() => router.push(APP_ROUTES.LOGIN), 1200);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="verify"
      title="Verifikasi Email OTP 6 Digit"
      subtitle="Masukkan email terdaftar dan kode OTP 6 digit yang berlaku 15 menit."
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
          placeholder="123456"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <Button type="submit" loading={isSubmitting} leftIcon={CheckCircle2} fullWidth>
          Verifikasi Akun
        </Button>
      </form>
    </AuthShellCard>
  );
}
