"use client";

import {
  AlertCircle,
  Building2,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  ShieldCheck,
  User,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { UserRole } from "@/libs/enums";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import { Button } from "@/shared-ui/components/Button";
import { TextInput } from "@/shared-ui/components/TextInput";

const IS_DEV_MODE = process.env.NODE_ENV === "development";
const DEV_QUICK_ROLES = [
  {
    label: "Pengurus Masjid / Musholla",
    role: UserRole.PENGURUS_MASJID,
    icon: Building2,
  },
  {
    label: "Admin LTMNU",
    role: UserRole.ADMIN_LTMNU,
    icon: UserCheck,
  },
  {
    label: "Super Admin",
    role: UserRole.SUPER_ADMIN,
    icon: ShieldCheck,
  },
] as const;

export function LoginForm() {
  const authApi = useAuthApi();
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const performLogin = async (loginIdentifier: string, loginPassword: string) => {
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await authApi.login(loginIdentifier, loginPassword);
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal masuk. Periksa kembali kredensial Anda.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await performLogin(identifier, password);
  };

  const handleDevQuickLogin = async (role: UserRole) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const result = await authApi.devQuickLogin(role);
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal masuk mode development.");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="login"
      title="Masuk ke TakmirDigital"
      subtitle="Gunakan username atau email terdaftar beserta password akun Anda."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {errorMessage ? (
          <div
            role="alert"
            className="animate-auth-in flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="relative">
          <User
            className="pointer-events-none absolute left-3.5 bottom-3.5 h-4 w-4 text-[#64748b]"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <TextInput
            label="Username atau Email"
            name="identifier"
            type="text"
            required
            autoComplete="username"
            placeholder="takmir_alittihad atau email@masjid.or.id"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 bottom-3.5 h-4 w-4 text-[#64748b]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <TextInput
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Minimal 12 karakter"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-12 pl-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              className="absolute right-1 bottom-0.5 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-[#64748b] transition-colors hover:bg-[#f4f7f5] hover:text-[#172b24]"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" strokeWidth={1.75} />
              ) : (
                <Eye className="h-4 w-4" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <Link
            href="/forgot-password"
            className="inline-flex min-h-11 items-center font-medium text-[#16734f] transition-colors hover:text-[#064d36] hover:underline"
          >
            Lupa password?
          </Link>
          <Link
            href="/verify-email"
            className="inline-flex min-h-11 items-center font-medium text-[#0b8c87] transition-colors hover:text-[#064d36] hover:underline"
          >
            Verifikasi kode OTP
          </Link>
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={isSubmitting}
          leftIcon={<LogIn className="h-4 w-4" strokeWidth={1.75} />}
          className="w-full transition-all active:scale-[0.99]"
        >
          Masuk ke Dashboard
        </Button>

        {IS_DEV_MODE ? (
          <div className="rounded-xl border border-dashed border-[#16734f]/35 bg-[#eaf5ef]/50 p-4">
            <p className="text-xs font-semibold text-[#064d36]">
              Login Cepat Pengujian (Khusus Mode Development)
            </p>
            <p className="mt-0.5 text-[11px] text-[#64748b]">
              Masuk langsung via endpoint dev-only server-side tanpa menyimpan sandi di kode klien.
              Otomatis nonaktif di production.
            </p>
            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {DEV_QUICK_ROLES.map((item) => {
                const Icon = item.icon;
                return (
                  <Button
                    key={item.role}
                    type="button"
                    variant="outline"
                    disabled={isSubmitting}
                    onClick={() => void handleDevQuickLogin(item.role)}
                    leftIcon={<Icon className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />}
                    className="w-full text-xs"
                  >
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}

        <p className="border-t border-[#e2e8f0] pt-4 text-center text-sm text-[#64748b]">
          Belum memiliki akun pengurus masjid?{" "}
          <Link
            href="/register"
            className="font-semibold text-[#16734f] transition-colors hover:text-[#064d36] hover:underline"
          >
            Daftar Pengurus
          </Link>
        </p>
      </form>
    </AuthShellCard>
  );
}
