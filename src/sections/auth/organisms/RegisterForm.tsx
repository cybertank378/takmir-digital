"use client";

import { CheckCircle2 } from "lucide-react";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useEffect, useMemo, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import { type DistrictOption, useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import {
  type PasswordRuleItem,
  RegisterStep1Account,
} from "@/sections/auth/molecules/RegisterStep1Account";
import { RegisterStep2Mosque } from "@/sections/auth/molecules/RegisterStep2Mosque";
import { AuthShellCard } from "@/sections/auth/organisms/AuthShellCard";
import { Button } from "@/shared-ui/components/Button";

type StepNumber = 1 | 2;

const STEP1_FIELDS = new Set(["managerName", "email", "phone", "username", "password"]);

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

  const passwordRules: readonly PasswordRuleItem[] = useMemo(
    () => [
      { id: "length", label: "Minimal 12 karakter", valid: password.length >= 12 },
      {
        id: "case",
        label: "Huruf besar & kecil",
        valid: /[a-z]/.test(password) && /[A-Z]/.test(password),
      },
      { id: "digit", label: "Angka", valid: /[0-9]/.test(password) },
      { id: "symbol", label: "Simbol", valid: /[^A-Za-z0-9]/.test(password) },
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

      router.push(APP_ROUTES.verifyEmailWithEmail(res.data.email || email));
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
        <Button
          type="button"
          variant="ghost"
          color={step === 1 ? "primary" : "secondary"}
          onClick={() => {
            if (step === 2) handlePrevStep();
          }}
          className={`min-h-11 justify-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold ${
            step === 1
              ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200 hover:bg-white"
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
          <span className="truncate">Akun Pengurus</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          color={step === 2 ? "primary" : "secondary"}
          onClick={() => {
            if (step === 1) handleNextStep();
          }}
          className={`min-h-11 justify-start gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold ${
            step === 2
              ? "bg-white text-emerald-800 shadow-sm ring-1 ring-emerald-200 hover:bg-white"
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
          <span className="truncate">Data Masjid &amp; Lokasi</span>
        </Button>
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
          <RegisterStep1Account
            managerName={managerName}
            email={email}
            phone={phone}
            username={username}
            password={password}
            passwordRules={passwordRules}
            fieldErrors={fieldErrors}
            onManagerNameChange={setManagerName}
            onEmailChange={setEmail}
            onPhoneChange={setPhone}
            onUsernameChange={setUsername}
            onPasswordChange={setPassword}
            onNextStep={handleNextStep}
          />
        ) : (
          <RegisterStep2Mosque
            worshipPlaceType={worshipPlaceType}
            mosqueName={mosqueName}
            districtCode={districtCode}
            subDistrictCode={subDistrictCode}
            fullAddress={fullAddress}
            districts={districts}
            subDistrictOptions={subDistrictOptions}
            isLoadingRegions={isLoadingRegions}
            isSubmitting={isSubmitting}
            fieldErrors={fieldErrors}
            onWorshipPlaceTypeChange={setWorshipPlaceType}
            onMosqueNameChange={setMosqueName}
            onDistrictChange={(nextCode) => {
              setDistrictCode(nextCode);
              setSubDistrictCode("");
            }}
            onSubDistrictChange={setSubDistrictCode}
            onFullAddressChange={setFullAddress}
            onPrevStep={handlePrevStep}
          />
        )}
      </form>
    </AuthShellCard>
  );
}
