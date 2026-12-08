"use client";

import { ArrowLeft, Calendar, Check, IdCard, MapPin, Printer, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { VerificationStatus } from "@/libs/enums";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";

interface MosqueQrCardViewProps {
  readonly mosque: MosqueProfileDTO;
  readonly backHref: string;
}

export function MosqueQrCardView({ mosque, backHref }: MosqueQrCardViewProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  useEffect(() => {
    let active = true;
    const rawOrigin =
      process.env.NEXT_PUBLIC_APP_URL ||
      (typeof window !== "undefined" ? window.location.origin : "https://takmir.ltmnu.or.id");
    const origin = rawOrigin.replace(/\/+$/, "");
    const verifyUrl = `${origin}/?search=${encodeURIComponent(mosque.ltmnuCode)}`;

    QRCode.toDataURL(verifyUrl, {
      errorCorrectionLevel: "H",
      margin: 1,
      width: 360,
      color: {
        dark: "#0b1f16",
        light: "#ffffff",
      },
    })
      .then((url) => {
        if (active) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl("");
        }
      });

    return () => {
      active = false;
    };
  }, [mosque.ltmnuCode]);

  const isVerified = mosque.verificationStatus === VerificationStatus.TERVERIFIKASI;
  const registrationYear = mosque.verifiedAt
    ? new Date(mosque.verifiedAt).getFullYear()
    : new Date().getFullYear();

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5">
      {/* Toolbar (hidden on print) */}
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <div className="flex items-center gap-3">
          <Link
            href={backHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#e2e8f0] bg-white px-3.5 py-2 text-sm font-medium text-[#172b24] transition-colors hover:bg-[#f4f7f5]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Kembali</span>
          </Link>
          <p className="text-sm font-medium text-[#475569]">
            TakmirDigital · Kartu QR Code Registrasi Masjid
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#064d36] px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#16734f]"
        >
          <Printer className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          <span>Cetak / Simpan PDF</span>
        </button>
      </div>

      {/* Printable Landscape QR Card (zero overlap flex-col architecture) */}
      <article
        aria-label="Kartu QR Code Registrasi Masjid LTMNU"
        className="flex flex-col overflow-hidden rounded-[24px] border-4 border-[#064d36] bg-white shadow-md print:w-full print:shadow-none"
      >
        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 gap-6 p-6 sm:grid-cols-12 sm:p-7">
          {/* Left Identity & Metadata Column */}
          <div className="flex min-w-0 flex-col justify-between gap-4 sm:col-span-7">
            {/* LTM NU Header */}
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[#064d36] px-2 text-white">
                <span className="text-[10px] font-bold tracking-widest">LTM</span>
                <span className="font-display text-lg font-extrabold leading-none tracking-wider">
                  NU
                </span>
              </div>
              <div className="h-12 w-0.5 shrink-0 bg-[#064d36]" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-display text-xl font-extrabold leading-none tracking-tight text-[#064d36] sm:text-2xl">
                  LTM NU
                </p>
                <p className="mt-0.5 text-xs font-bold tracking-wide text-[#172b24] uppercase sm:text-sm">
                  KOTA TANGERANG
                </p>
                <p className="text-[10px] font-medium tracking-wide text-[#475569] uppercase">
                  LEMBAGA TA'MIR MASJID NAHDLATUL ULAMA
                </p>
              </div>
            </div>

            {/* Mosque Name + Location */}
            <div className="min-w-0 text-center sm:text-left">
              <h2 className="break-words font-display text-2xl font-extrabold leading-tight tracking-tight text-[#064d36] uppercase sm:text-[26px]">
                {mosque.name}
              </h2>

              <div className="my-2.5 flex items-center gap-2" aria-hidden="true">
                <span className="h-px flex-1 bg-[#064d36]/40" />
                <span className="h-2 w-2 rounded-full bg-[#064d36]" />
                <span className="h-px flex-1 bg-[#064d36]/40" />
              </div>

              <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#172b24]">
                <MapPin className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={2} />
                <span>{mosque.districtName}, Kota Tangerang, Banten</span>
              </p>
            </div>

            {/* Verification Banner */}
            <div className="flex items-center gap-3 rounded-xl bg-[#064d36] px-4 py-3 text-white">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white">
                <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold leading-tight tracking-wide uppercase">
                  {isVerified ? "TERDAFTAR & TERVERIFIKASI" : "TERDAFTAR DI LTMNU"}
                </p>
                <p className="mt-0.5 text-[11px] font-semibold tracking-wider text-emerald-100 uppercase">
                  LTM NU KOTA TANGERANG
                </p>
              </div>
            </div>

            {/* Registration Metadata Box */}
            <div className="space-y-2 rounded-xl bg-[#eaf5ef] p-3.5 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#475569]">
                  <IdCard className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                  <span>ID REGISTRASI</span>
                </span>
                <span className="font-mono font-extrabold text-[#064d36]">{mosque.ltmnuCode}</span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#475569]">
                  <Calendar className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                  <span>TAHUN REGISTRASI</span>
                </span>
                <span className="tabular-nums font-extrabold text-[#172b24]">
                  {registrationYear}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-semibold text-[#475569]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                  <span>STATUS</span>
                </span>
                <span className="font-extrabold text-[#064d36]">
                  {isVerified ? "TERVERIFIKASI" : "TERDAFTAR"}
                </span>
              </div>
            </div>
          </div>

          {/* Right QR Verification Column */}
          <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#064d36] bg-white sm:col-span-5">
            <div className="bg-[#064d36] px-4 py-3 text-center">
              <p className="text-sm font-extrabold tracking-wide text-white uppercase">
                SCAN UNTUK VERIFIKASI
              </p>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-5">
              <div className="relative flex h-48 w-48 items-center justify-center rounded-xl bg-white p-1 sm:h-52 sm:w-52">
                {qrDataUrl ? (
                  <Image
                    src={qrDataUrl}
                    alt={`QR Code ${mosque.ltmnuCode}`}
                    width={208}
                    height={208}
                    unoptimized
                    className="h-full w-full object-contain"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#f4f7f5] text-xs text-[#64748b]">
                    Memuat QR Code...
                  </div>
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute flex h-10 w-10 items-center justify-center rounded-lg border-2 border-white bg-[#064d36] text-[11px] font-extrabold text-white shadow-xs"
                >
                  NU
                </div>
              </div>

              <div className="w-full rounded-full bg-[#064d36] px-4 py-2 text-center">
                <span className="font-mono text-xs font-extrabold tracking-wider text-white sm:text-sm">
                  {mosque.ltmnuCode}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Footer Bar (separate flex row, guaranteed zero overlap) */}
        <footer className="bg-[#064d36] px-6 py-3 text-center text-xs font-medium text-white sm:text-sm">
          &ldquo;Memakmurkan Masjid, Dimakmurkan Masjid&rdquo; &nbsp;|&nbsp;
          www.ltmnukotatangerang.com
        </footer>
      </article>

      <p className="text-center text-xs text-[#64748b] print:hidden">
        Kartu QR Code terhubung ke profil publik TakmirDigital menggunakan ID registrasi{" "}
        <span className="font-mono font-semibold text-[#172b24]">{mosque.ltmnuCode}</span>.
      </p>
    </div>
  );
}
