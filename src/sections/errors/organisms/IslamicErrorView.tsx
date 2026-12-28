"use client";

import { ArrowLeft, Home, LayoutDashboard, LogIn, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { APP_ROUTES } from "@/libs/Constants";
import {
  type ErrorCodeVariant,
  IslamicErrorIllustration,
} from "@/sections/errors/atoms/IslamicErrorIllustration";
import { IslamicErrorQuoteCard } from "@/sections/errors/molecules/IslamicErrorQuoteCard";
import { Button } from "@/shared-ui/components/Button";
import { LtmnuLogo } from "@/shared-ui/components/Icons";

interface ErrorCopyConfig {
  readonly badge: string;
  readonly greeting: string;
  readonly title: string;
  readonly description: string;
  readonly arabicQuote: string;
  readonly translation: string;
  readonly reference: string;
}

const ERROR_COPY_MAP: Readonly<Record<ErrorCodeVariant, ErrorCopyConfig>> = {
  "404": {
    badge: "Galat 404 · Halaman Tidak Ditemukan",
    greeting: "Assalamu'alaikum Warahmatullahi Wabarakatuh",
    title: "Halaman yang Anda Tuju Belum Ditemukan",
    description:
      "Tautan yang Anda buka mungkin sudah berpindah, dihapus, atau alamatnya kurang tepat. Mari kembali ke beranda atau dashboard TakmirDigital.",
    arabicQuote: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
    translation: "Tunjukilah kami jalan yang lurus.",
    reference: "QS. Al-Fatihah: 6",
  },
  "403": {
    badge: "Galat 403 · Akses Dibatasi",
    greeting: "Mohon Maaf, Wewenang Akses Terbatas",
    title: "Anda Tidak Memiliki Izin Membuka Halaman Ini",
    description:
      "Halaman ini dikhususkan bagi peran pengguna yang berwenang demi menjaga keamanan data masjid dan amanah administrasi LTMNU Kota Tangerang.",
    arabicQuote: "إِنَّ اللَّهَ يَأْمُرُكُمْ أَنْ تُؤَدُّوا الْأَمَانَاتِ إِلَىٰ أَهْلِهَا",
    translation:
      "Sesungguhnya Allah menyuruh kamu menyampaikan amanat kepada yang berhak menerimanya.",
    reference: "QS. An-Nisa: 58",
  },
  "401": {
    badge: "Galat 401 · Autentikasi Diperlukan",
    greeting: "Sesi Masuk Diperlukan",
    title: "Silakan Masuk Terlebih Dahulu",
    description:
      "Sesi akun Anda telah berakhir atau Anda belum masuk ke sistem TakmirDigital. Silakan masuk kembali untuk melanjutkan pengelolaan data masjid.",
    arabicQuote: "وَتَعَاوَنُوا عَلَى الْبِرِّ وَالتَّقْوَىٰ",
    translation: "Dan tolong-menolonglah kamu dalam (mengerjakan) kebajikan dan takwa.",
    reference: "QS. Al-Ma'idah: 2",
  },
  "500": {
    badge: "Galat 500 · Kendala Sistem",
    greeting: "Mohon Maaf atas Ketidaknyamanannya",
    title: "Terjadi Kendala Sementara pada Layanan",
    description:
      "Sistem sedang mengalami gangguan tak terduga. Data masjid Anda tetap terjaga — silakan coba muat ulang halaman beberapa saat lagi.",
    arabicQuote: "فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",
    translation: "Sesungguhnya bersama kesulitan ada kemudahan.",
    reference: "QS. Al-Insyirah: 5",
  },
  "503": {
    badge: "Status 503 · Pemeliharaan Berkala",
    greeting: "Layanan Sedang Ditingkatkan",
    title: "Sistem Sedang dalam Pemeliharaan Sejenak",
    description:
      "Tim LTMNU Kota Tangerang sedang melakukan penyempurnaan sistem TakmirDigital agar layanan pendataan masjid semakin baik dan andal.",
    arabicQuote: "وَبَشِّرِ الصَّابِرِينَ",
    translation: "Dan sampaikanlah kabar gembira kepada orang-orang yang sabar.",
    reference: "QS. Al-Baqarah: 155",
  },
};

export interface IslamicErrorViewProps {
  readonly code: ErrorCodeVariant;
  readonly digest?: string;
  readonly onRetry?: () => void;
}

export function IslamicErrorView({ code, digest, onRetry }: IslamicErrorViewProps) {
  const router = useRouter();
  const copy = ERROR_COPY_MAP[code];

  const handleGoHome = () => {
    router.push(APP_ROUTES.HOME);
  };

  const handleGoDashboard = () => {
    router.push(APP_ROUTES.DASHBOARD);
  };

  const handleGoLogin = () => {
    router.push(APP_ROUTES.LOGIN);
  };

  const handleGoBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push(APP_ROUTES.HOME);
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
      return;
    }
    router.refresh();
  };

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f4f7f5] px-4 py-10 text-[#172b24]">
      {/* Subtle Decorative Arch Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-[#064d36]/10 to-transparent"
      />

      <div className="relative z-10 w-full max-w-xl rounded-3xl border border-[#dce7e1] bg-white p-6 shadow-sm sm:p-9">
        {/* Brand Header */}
        <div className="mb-5 flex items-center justify-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#064d36] p-1.5 shadow-xs">
            <LtmnuLogo className="h-full w-full object-contain" />
          </div>
          <div className="text-left leading-tight">
            <p className="font-display text-sm font-bold text-[#064d36]">TakmirDigital</p>
            <p className="text-[11px] text-[#64748b]">LTMNU Kota Tangerang</p>
          </div>
        </div>

        {/* Islamic Vector Illustration */}
        <IslamicErrorIllustration code={code} />

        {/* Status Pill & Copy */}
        <div className="mt-4 text-center">
          <span className="inline-flex items-center rounded-full border border-[#b7e1cc] bg-[#eaf5ef] px-3 py-1 text-xs font-bold text-[#064d36]">
            {copy.badge}
          </span>
          <p className="mt-3 text-xs font-semibold text-[#16734f]">{copy.greeting}</p>
          <h1 className="font-display mt-1 text-2xl font-bold tracking-tight text-[#172b24] sm:text-[26px]">
            {copy.title}
          </h1>
          <p className="mx-auto mt-2.5 max-w-md text-sm leading-relaxed text-[#475569]">
            {copy.description}
          </p>
          {digest ? (
            <p className="mt-2 font-mono text-[11px] text-[#94a3b8]">Kode Referensi: {digest}</p>
          ) : null}
        </div>

        {/* Islamic Wisdom Reminder */}
        <div className="mt-5">
          <IslamicErrorQuoteCard
            arabicQuote={copy.arabicQuote}
            translation={copy.translation}
            reference={copy.reference}
          />
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          {code === "500" || code === "503" ? (
            <Button
              type="button"
              variant="filled"
              color="primary"
              leftIcon={RefreshCw}
              onClick={handleRetry}
            >
              Coba Muat Ulang
            </Button>
          ) : null}

          {code === "401" ? (
            <Button
              type="button"
              variant="filled"
              color="primary"
              leftIcon={LogIn}
              onClick={handleGoLogin}
            >
              Masuk ke Akun
            </Button>
          ) : null}

          {code === "404" || code === "403" ? (
            <Button
              type="button"
              variant="filled"
              color="primary"
              leftIcon={LayoutDashboard}
              onClick={handleGoDashboard}
            >
              Ke Dashboard
            </Button>
          ) : null}

          <Button
            type="button"
            variant="label"
            color="primary"
            leftIcon={Home}
            onClick={handleGoHome}
          >
            Portal Publik
          </Button>

          <Button
            type="button"
            variant="outline"
            color="secondary"
            leftIcon={ArrowLeft}
            onClick={handleGoBack}
          >
            Halaman Sebelumnya
          </Button>
        </div>
      </div>
    </main>
  );
}
