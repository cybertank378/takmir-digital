"use client";

import { ArrowRight, CheckCircle2, Circle, User } from "lucide-react";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export interface PasswordRuleItem {
  readonly id: string;
  readonly label: string;
  readonly valid: boolean;
}

interface RegisterStep1AccountProps {
  readonly managerName: string;
  readonly email: string;
  readonly phone: string;
  readonly username: string;
  readonly password: string;
  readonly passwordRules: readonly PasswordRuleItem[];
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  readonly onManagerNameChange: (value: string) => void;
  readonly onEmailChange: (value: string) => void;
  readonly onPhoneChange: (value: string) => void;
  readonly onUsernameChange: (value: string) => void;
  readonly onPasswordChange: (value: string) => void;
  readonly onNextStep: () => void;
}

export function RegisterStep1Account({
  managerName,
  email,
  phone,
  username,
  password,
  passwordRules,
  fieldErrors,
  onManagerNameChange,
  onEmailChange,
  onPhoneChange,
  onUsernameChange,
  onPasswordChange,
  onNextStep,
}: RegisterStep1AccountProps) {
  return (
    <div className="animate-auth-in space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-800 uppercase">
        <User className="h-4 w-4" aria-hidden="true" />
        <span>Identitas &amp; Kredensial Pengurus</span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Nama Pengurus"
          required
          autoComplete="name"
          placeholder="Nama lengkap sesuai KTP"
          value={managerName}
          onChange={(e) => onManagerNameChange(e.target.value)}
          error={fieldErrors.managerName?.[0]}
        />
        <TextField
          label="Email Aktif"
          type="email"
          required
          autoComplete="email"
          placeholder="Masukkan alamat email anda"
          value={email}
          onChange={(e) => onEmailChange(e.target.value)}
          error={fieldErrors.email?.[0]}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="No. HP / WhatsApp"
          required
          autoComplete="tel"
          placeholder="0812xxxxxxxx"
          value={phone}
          onChange={(e) => onPhoneChange(e.target.value)}
          error={fieldErrors.phone?.[0]}
        />
        <TextField
          label="Username"
          required
          autoComplete="username"
          placeholder="Masukkan username (huruf kecil, tanpa spasi)"
          value={username}
          onChange={(e) => onUsernameChange(e.target.value)}
          error={fieldErrors.username?.[0]}
        />
      </div>

      <div className="space-y-2">
        <TextField
          label="Password"
          type="password"
          required
          enablePasswordToggle
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Buat password yang kuat"
          value={password}
          onChange={(e) => onPasswordChange(e.target.value)}
          onInput={(e) => onPasswordChange(e.currentTarget.value)}
          error={fieldErrors.password?.[0]}
        />

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <p className="mb-2 text-xs font-semibold text-slate-600">Kriteria Keamanan Password</p>
          <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {passwordRules.map((rule) => (
              <div
                key={rule.id}
                className={`flex items-center gap-2 text-xs font-medium ${
                  rule.valid ? "text-emerald-700" : "text-slate-500"
                }`}
              >
                {rule.valid ? (
                  <CheckCircle2
                    className="h-3.5 w-3.5 shrink-0 text-emerald-600"
                    aria-hidden="true"
                  />
                ) : (
                  <Circle className="h-3.5 w-3.5 shrink-0 text-slate-300" aria-hidden="true" />
                )}
                <span>{rule.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="pt-2">
        <Button type="button" size="lg" onClick={onNextStep} className="w-full active:scale-[0.99]">
          <span>Lanjut ke Data Masjid</span>
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
