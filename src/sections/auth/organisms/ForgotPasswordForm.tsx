"use client";

import { Mail } from "lucide-react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import Button from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export function ForgotPasswordForm() {
  const authApi = useAuthApi();
  const router = useRouter();

  const handleNavigateResetPassword = () => {
    router.push(APP_ROUTES.resetPasswordWithEmail(email));
  };
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const result = await authApi.forgotPassword(email);
      if (!result.ok) {
        setErrorMessage(result.message ?? "Permintaan reset password gagal.");
        return;
      }

      setSuccessMessage(
        result.data.message ?? "Jika email terdaftar, kode OTP reset password telah dikirim.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="forgot"
      title="Lupa Password"
      subtitle="Masukkan email Anda untuk menerima kode OTP reset password (berlaku 15 menit)."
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
            <p>{successMessage}</p>
            <Button
              type="button"
              variant="text"
              color="primary"
              size="sm"
              onClick={handleNavigateResetPassword}
              className="mt-2 px-0 font-semibold underline"
            >
              Lanjut ke Halaman Reset Password →
            </Button>
          </div>
        ) : null}

        <TextField
          label="Email Akun"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button type="submit" loading={isSubmitting} leftIcon={Mail} fullWidth>
          Kirim Kode Reset Password
        </Button>
      </form>
    </AuthShellCard>
  );
}
