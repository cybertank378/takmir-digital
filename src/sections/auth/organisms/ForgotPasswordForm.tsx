"use client";

import { Mail } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import { Button } from "@/shared-ui/components/Button";
import { TextInput } from "@/shared-ui/components/TextInput";

export function ForgotPasswordForm() {
  const authApi = useAuthApi();
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
            <Link
              href={`/reset-password?email=${encodeURIComponent(email)}`}
              className="mt-2 inline-block font-semibold underline"
            >
              Lanjut ke Halaman Reset Password →
            </Link>
          </div>
        ) : null}

        <TextInput
          label="Email Akun"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Button
          type="submit"
          isLoading={isSubmitting}
          leftIcon={<Mail className="h-4 w-4" strokeWidth={1.75} />}
          className="w-full"
        >
          Kirim Kode Reset Password
        </Button>
      </form>
    </AuthShellCard>
  );
}
