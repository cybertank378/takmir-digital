"use client";

import { KeyRound } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { type FormEvent, useState } from "react";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import { Button } from "@/shared-ui/components/Button";
import { TextInput } from "@/shared-ui/components/TextInput";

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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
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
      setTimeout(() => router.push("/login"), 1200);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="reset"
      title="Atur Ulang Password"
      subtitle="Masukkan kode OTP 6 digit dan tetapkan password baru minimal 12 karakter."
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

        <TextInput
          label="Email Terdaftar"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <TextInput
          label="Kode OTP (6 Digit)"
          type="text"
          inputMode="numeric"
          maxLength={6}
          required
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <TextInput
          label="Password Baru"
          type="password"
          required
          placeholder="Minimal 12 karakter"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />

        <TextInput
          label="Konfirmasi Password Baru"
          type="password"
          required
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />

        <Button
          type="submit"
          isLoading={isSubmitting}
          leftIcon={<KeyRound className="h-4 w-4" strokeWidth={1.75} />}
          className="w-full"
        >
          Simpan Password Baru
        </Button>
      </form>
    </AuthShellCard>
  );
}
