"use client";

import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  MapPin,
  Send,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { type DistrictOption, useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import { Button } from "@/shared-ui/components/Button";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextArea } from "@/shared-ui/components/TextArea";
import { TextInput } from "@/shared-ui/components/TextInput";

type StepNumber = 1 | 2;

const STEP1_FIELDS = new Set(["managerName", "email", "phone", "username", "password"]);

interface PasswordRule {
  readonly id: string;
  readonly label: string;
  readonly valid: boolean;
}

export function RegisterForm() {
  const router = useRouter();
  const { getRegions, register } = useAuthApi();

  const [step, setStep] = useState<StepNumber>(1);
  const [districts, setDistricts] = useState<readonly DistrictOption[]>([]);
  const [isLoadingRegions, setIsLoadingRegions] = useState(true);

  const [managerName, setManagerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [worshipPlaceType, setWorshipPlaceType] = useState<"MASJID" | "MUSHOLLA">("MASJID");
  const [mosqueName, setMosqueName] = useState("");
  const [districtCode, setDistrictCode] = useState("");
  const [subDistrictCode, setSubDistrictCode] = useState("");
  const [fullAddress, setFullAddress] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Readonly<Record<string, readonly string[]>>>({});

  useEffect(() => {
    let active = true;
    setIsLoadingRegions(true);
    getRegions()
      .then((res) => {
        if (!active) return;
        if (res.ok) {
          setDistricts(res.data);
        } else {
          setErrorMessage(res.message);
        }
      })
      .finally(() => {
        if (active) setIsLoadingRegions(false);
      });
    return () => {
      active = false;
    };
  }, [getRegions]);

  const subDistrictOptions = useMemo(() => {
    const selected = districts.find((d) => d.code === districtCode);
    return (
      selected?.subDistricts.map((s) => ({
        value: s.code,
        label: s.name,
      })) ?? []
    );
  }, [districts, districtCode]);

  const passwordRules: readonly PasswordRule[] = useMemo(
    () => [
      {
        id: "length",
        label: "Minimal 12 karakter",
        valid: password.length >= 12,
      },
      {
        id: "case",
        label: "Huruf besar & kecil",
        valid: /[a-z]/.test(password) && /[A-Z]/.test(password),
      },
      {
        id: "digit",
        label: "Angka",
        valid: /[0-9]/.test(password),
      },
      {
        id: "symbol",
        label: "Simbol",
        valid: /[^A-Za-z0-9]/.test(password),
      },
    ],
    [password],
  );

  const allPasswordRulesMet = passwordRules.every((rule) => rule.valid);

  const validateStep1 = (): boolean => {
    const errors: Record<string, string[]> = {};
    if (!managerName.trim()) {
      errors.managerName = ["Nama pengurus wajib diisi."];
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = ["Masukkan alamat email yang valid."];
    }
    if (!phone.trim() || phone.trim().length < 8) {
      errors.phone = ["Nomor HP / WhatsApp minimal 8 digit."];
    }
    if (!username.trim() || !/^[a-zA-Z0-9._-]{4,32}$/.test(username.trim())) {
      errors.username = ["Username 4-32 karakter (huruf, angka, titik, garis bawah, atau strip)."];
    }
    if (!allPasswordRulesMet) {
      errors.password = ["Password belum memenuhi seluruh kriteria keamanan."];
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage("Mohon periksa kembali data akun pengurus pada Langkah 1.");
      return false;
    }

    setFieldErrors({});
    setErrorMessage(null);
    return true;
  };

  const handleNextStep = () => {
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handlePrevStep = () => {
    setErrorMessage(null);
    setStep(1);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleNextStep();
      return;
    }

    setErrorMessage(null);
    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const res = await register({
        managerName,
        email,
        phone,
        username,
        password,
        worshipPlaceType,
        mosqueName,
        districtCode,
        subDistrictCode,
        fullAddress,
      });

      if (!res.ok) {
        setErrorMessage(res.message);
        const serverErrors = res.fieldErrors ?? {};
        setFieldErrors(serverErrors);

        const hasStep1Error = Object.keys(serverErrors).some((key) => STEP1_FIELDS.has(key));
        if (hasStep1Error) {
          setStep(1);
        }
        return;
      }

      router.push(`/verify-email?email=${encodeURIComponent(res.data.email || email)}`);
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat mendaftar.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShellCard
      activeTab="register"
      title="Pendaftaran Pengurus Masjid / Musholla"
      subtitle="Lengkapi identitas pengurus dan data masjid untuk menerima kode verifikasi OTP 6 digit via email."
    >
      <div
        className="mb-6 grid grid-cols-2 gap-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-2"
        role="tablist"
        aria-label="Tahapan Pendaftaran"
      >
        <button
          type="button"
          onClick={() => {
            if (step === 2) handlePrevStep();
          }}
          className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all ${
            step === 1
              ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200"
              : "text-emerald-700 hover:bg-white/60"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step === 1 ? "bg-emerald-700 text-white" : "bg-emerald-100 text-emerald-800"
            }`}
          >
            {step > 1 ? <CheckCircle2 className="h-4 w-4" /> : "1"}
          </span>
          <span className="truncate">1. Akun Pengurus</span>
        </button>

        <button
          type="button"
          onClick={() => {
            if (step === 1) handleNextStep();
          }}
          className={`flex min-h-11 items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold transition-all ${
            step === 2
              ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200"
              : "text-slate-500 hover:bg-white/60 hover:text-slate-700"
          }`}
        >
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              step === 2 ? "bg-emerald-700 text-white" : "bg-slate-200 text-slate-600"
            }`}
          >
            2
          </span>
          <span className="truncate">2. Data Masjid & Lokasi</span>
        </button>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          {errorMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        {step === 1 ? (
          <div className="animate-auth-in space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-800 uppercase">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>Identitas & Kredensial Pengurus</span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="Nama Pengurus"
                required
                autoComplete="name"
                placeholder="Nama lengkap sesuai KTP"
                value={managerName}
                onChange={(e) => setManagerName(e.target.value)}
                error={fieldErrors.managerName?.[0]}
              />
              <TextInput
                label="Email Aktif"
                type="email"
                required
                autoComplete="email"
                placeholder="takmir@masjid.or.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email?.[0]}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput
                label="No. HP / WhatsApp"
                required
                autoComplete="tel"
                placeholder="0812xxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={fieldErrors.phone?.[0]}
              />
              <TextInput
                label="Username"
                required
                autoComplete="username"
                placeholder="takmir_alikhlas"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                error={fieldErrors.username?.[0]}
              />
            </div>

            <div className="space-y-2">
              <div className="relative">
                <TextInput
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="new-password"
                  placeholder="Buat password yang kuat"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  error={fieldErrors.password?.[0]}
                  className="pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  className="absolute top-[29px] right-1 flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                <p className="mb-2 text-xs font-semibold text-slate-600">
                  Kriteria Keamanan Password
                </p>
                <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {passwordRules.map((rule) => (
                    <li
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
                        <Circle
                          className="h-3.5 w-3.5 shrink-0 text-slate-300"
                          aria-hidden="true"
                        />
                      )}
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-2">
              <Button
                type="button"
                size="lg"
                onClick={handleNextStep}
                className="w-full active:scale-[0.99]"
              >
                <span>Lanjut ke Data Masjid</span>
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="animate-auth-in space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-800 uppercase">
              <Building2 className="h-4 w-4" aria-hidden="true" />
              <span>Profil Masjid / Musholla & Wilayah</span>
            </div>

            <div className="space-y-1.5">
              <span className="block text-sm font-medium text-slate-700">
                Jenis Tempat Ibadah <span className="text-rose-600">*</span>
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {(["MASJID", "MUSHOLLA"] as const).map((typeOption) => {
                  const active = worshipPlaceType === typeOption;
                  return (
                    <button
                      key={typeOption}
                      type="button"
                      onClick={() => setWorshipPlaceType(typeOption)}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-all ${
                        active
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 shadow-sm"
                          : "border-slate-300 bg-white text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <Building2 className="h-4 w-4" aria-hidden="true" />
                      <span>{typeOption === "MASJID" ? "Masjid" : "Musholla"}</span>
                    </button>
                  );
                })}
              </div>
              {fieldErrors.worshipPlaceType?.[0] ? (
                <p className="text-xs text-rose-600">{fieldErrors.worshipPlaceType[0]}</p>
              ) : null}
            </div>

            <TextInput
              label="Nama Masjid / Musholla"
              required
              placeholder="Contoh: Masjid Agung Al-Ittihad"
              value={mosqueName}
              onChange={(e) => setMosqueName(e.target.value)}
              error={fieldErrors.mosqueName?.[0]}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField
                label="Kecamatan (Kota Tangerang)"
                required
                disabled={isLoadingRegions}
                placeholder={isLoadingRegions ? "Memuat daftar kecamatan..." : "Pilih Kecamatan"}
                value={districtCode}
                onChange={(e) => {
                  setDistrictCode(e.target.value);
                  setSubDistrictCode("");
                }}
                options={districts.map((d) => ({
                  value: d.code,
                  label: d.name,
                }))}
                error={fieldErrors.districtCode?.[0]}
              />
              <SelectField
                label="Kelurahan"
                required
                disabled={!districtCode || isLoadingRegions}
                placeholder={districtCode ? "Pilih Kelurahan" : "Pilih Kecamatan terlebih dahulu"}
                value={subDistrictCode}
                onChange={(e) => setSubDistrictCode(e.target.value)}
                options={subDistrictOptions}
                error={fieldErrors.subDistrictCode?.[0]}
              />
            </div>

            <div className="space-y-1">
              <TextArea
                label="Alamat Lengkap"
                required
                rows={3}
                placeholder="Nama jalan, nomor, RT/RW, dan patokan lokasi masjid/musholla"
                value={fullAddress}
                onChange={(e) => setFullAddress(e.target.value)}
                error={fieldErrors.fullAddress?.[0]}
              />
              <p className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Data wilayah digunakan untuk verifikasi oleh Admin LTMU Kota Tangerang.</span>
              </p>
            </div>

            <div className="grid gap-3 pt-2 sm:grid-cols-3">
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={handlePrevStep}
                disabled={isSubmitting}
                leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                className="sm:col-span-1"
              >
                Kembali
              </Button>
              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                className="active:scale-[0.99] sm:col-span-2"
              >
                Daftar & Kirim Kode OTP
              </Button>
            </div>
          </div>
        )}
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span>Sudah memiliki akun Takmir?</span>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center font-semibold text-emerald-700 hover:underline"
        >
          Masuk ke akun
        </Link>
      </div>
    </AuthShellCard>
  );
}
