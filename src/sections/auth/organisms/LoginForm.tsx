"use client";

import { AlertCircle, Lock, LogIn, ShieldCheck, User, UserCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { type SubmitEvent, useEffect, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { UserRole } from "@/libs/enums";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import {
  getPasswordValidationErrors,
  PASSWORD_POLICY_HINT,
} from "@/modules/users/domain/value-objects/PlainPassword";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import Button from "@/shared-ui/components/Button";
import { PengurusIcon } from "@/shared-ui/components/Icons";
import TextField from "@/shared-ui/components/TextField";

const IS_DEV_MODE = process.env.NODE_ENV === "development";
const DEV_QUICK_ROLES = [
  {
    label: "Pengurus Masjid",
    role: UserRole.PENGURUS_MASJID,
    icon: PengurusIcon,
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
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("reason") === "session_expired") {
      setSessionNotice(
        "Sesi Anda telah berakhir karena akun masuk di perangkat lain atau telah keluar. Silakan masuk kembali.",
      );
    }
  }, []);

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  const runAuthAction = async (
    action: () => Promise<{ readonly ok: boolean; readonly message?: string }>,
    fallbackError: string,
  ) => {
    setErrorMessage(null);
    setSessionNotice(null);
    setIsSubmitting(true);
    try {
      const result = await action();
      if (!result.ok) {
        setErrorMessage(result.message ?? fallbackError);
        return;
      }

      router.push(APP_ROUTES.DASHBOARD);
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const passwordErrors = getPasswordValidationErrors(password);
    if (passwordErrors.length > 0) {
      const firstError = passwordErrors[0] ?? PASSWORD_POLICY_HINT;
      setPasswordError(firstError);
      setErrorMessage(passwordErrors.join(". "));
      return;
    }

    setPasswordError(null);
    await runAuthAction(
      () => authApi.login(identifier, password),
      "Gagal masuk. Periksa kembali kredensial Anda.",
    );
  };

  const handleDevQuickLogin = async (role: UserRole) => {
    await runAuthAction(() => authApi.devQuickLogin(role), "Gagal masuk mode development.");
  };

  return (
    <AuthShellCard
      activeTab="login"
      title="Masuk ke TakmirDigital"
      subtitle="Gunakan username atau email terdaftar beserta password akun Anda."
    >
      <form onSubmit={handleSubmit} suppressHydrationWarning className="flex flex-col gap-5">
        {sessionNotice ? (
          <div
            role="status"
            className="animate-auth-in flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" strokeWidth={1.75} />
            <span>{sessionNotice}</span>
          </div>
        ) : null}

        {errorMessage ? (
          <div
            role="alert"
            className="animate-auth-in flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <TextField
          label="Username atau Email"
          name="identifier"
          type="text"
          required
          autoComplete="username"
          leftIcon={User}
          placeholder="Masukkan username atau email terdaftar"
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <TextField
            label="Password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            leftIcon={Lock}
            enablePasswordToggle
            placeholder={PASSWORD_POLICY_HINT}
            helperText={!passwordError ? PASSWORD_POLICY_HINT : undefined}
            error={passwordError ?? undefined}
            value={password}
            onChange={(e) => {
              const nextValue = e.target.value;
              setPassword(nextValue);
              if (passwordError) {
                const nextErrors = getPasswordValidationErrors(nextValue);
                setPasswordError(nextErrors[0] ?? null);
              }
            }}
          />

          <div className="flex items-center justify-end">
            <Button
              variant="text"
              size="sm"
              onClick={handleNavigate(APP_ROUTES.FORGOT_PASSWORD)}
              className="h-auto px-1 py-0.5 text-xs font-medium text-[#16734f] hover:bg-transparent hover:text-[#064d36] hover:underline"
            >
              Lupa password?
            </Button>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          isLoading={isSubmitting}
          leftIcon={<LogIn className="h-4 w-4" strokeWidth={1.75} />}
          className="transition-all active:scale-[0.99]"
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
                    variant="outline"
                    fullWidth
                    disabled={isSubmitting}
                    onClick={() => void handleDevQuickLogin(item.role)}
                    leftIcon={<Icon className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />}
                    className="text-xs"
                  >
                    {item.label}
                  </Button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-center gap-1 border-t border-[#e2e8f0] pt-4 text-sm text-[#64748b]">
          <span>Belum memiliki akun pengurus masjid?</span>
          <Button
            variant="text"
            size="sm"
            onClick={handleNavigate(APP_ROUTES.REGISTER)}
            className="px-1 py-0 text-sm font-semibold text-[#16734f] hover:bg-transparent hover:text-[#064d36] hover:underline"
          >
            Daftar Pengurus
          </Button>
        </div>
      </form>
    </AuthShellCard>
  );
}
