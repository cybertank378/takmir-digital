import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { AuthDetailField } from "@/sections/auth/atoms/AuthDetailField";

export type AuthTabKey = "login" | "register" | "verify" | "forgot" | "reset";

const PRIMARY_TABS: readonly {
  readonly key: AuthTabKey;
  readonly label: string;
  readonly href: string;
}[] = [
  { key: "login", label: "Masuk", href: "/login" },
  { key: "register", label: "Daftar Pengurus", href: "/register" },
];

interface AuthHeroViewProps {
  readonly activeTab: AuthTabKey;
}

export function AuthHeroView({ activeTab }: AuthHeroViewProps) {
  if (activeTab === "verify" || activeTab === "forgot" || activeTab === "reset") {
    return (
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-2 text-sm font-medium text-[#172b24] transition-colors hover:bg-[#eaf5ef] hover:text-[#064d36]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} />
          <span>Kembali ke Halaman Masuk</span>
        </Link>
        <Link
          href="/verify-email"
          className={`inline-flex min-h-11 items-center rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
            activeTab === "verify"
              ? "bg-[#eaf5ef] text-[#064d36]"
              : "text-[#64748b] hover:text-[#172b24]"
          }`}
        >
          Verifikasi OTP
        </Link>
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
