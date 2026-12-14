"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import { AuthDetailField } from "@/sections/auth/atoms/AuthDetailField";
import { Button } from "@/shared-ui/components/Button";

export type AuthTabKey = "login" | "register" | "verify" | "forgot" | "reset";

const PRIMARY_TABS: readonly {
  readonly key: AuthTabKey;
  readonly label: string;
  readonly href: string;
}[] = [
  { key: "login", label: "Masuk", href: APP_ROUTES.LOGIN },
  { key: "register", label: "Daftar Pengurus", href: APP_ROUTES.REGISTER },
];

interface AuthHeroViewProps {
  readonly activeTab: AuthTabKey;
}

export function AuthHeroView({ activeTab }: AuthHeroViewProps) {
  const router = useRouter();

  const handleNavigate = (path: string) => () => {
    router.push(path);
  };

  if (activeTab === "verify" || activeTab === "forgot" || activeTab === "reset") {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          color="secondary"
          size="sm"
          leftIcon={ArrowLeft}
          onClick={handleNavigate(APP_ROUTES.LOGIN)}
          className="min-h-11 border-[#e2e8f0] bg-white text-sm font-medium text-[#172b24] hover:bg-[#eaf5ef] hover:text-[#064d36]"
        >
          Kembali ke Halaman Masuk
        </Button>
        <Button
          type="button"
          variant={activeTab === "verify" ? "label" : "ghost"}
          color={activeTab === "verify" ? "primary" : "secondary"}
          size="sm"
          onClick={handleNavigate(APP_ROUTES.VERIFY_EMAIL)}
          className="min-h-11 text-xs font-medium"
        >
          Verifikasi OTP
        </Button>
      </div>
    );
  }

  return (
    <nav
      aria-label="Navigasi Autentikasi"
      className="mb-5 grid grid-cols-2 gap-1.5 rounded-xl border border-[#e2e8f0] bg-[#f4f7f5] p-1"
    >
      {PRIMARY_TABS.map((tab) => (
        <AuthDetailField
          key={tab.key}
          label={tab.label}
          href={tab.href}
          isActive={tab.key === activeTab}
        />
      ))}
    </nav>
  );
}
