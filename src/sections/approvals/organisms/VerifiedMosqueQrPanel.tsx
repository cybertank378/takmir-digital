"use client";

import {
    Calendar,
    Check,
    Copy,
    Download,
    IdCard,
    MapPin,
    Printer,
    Share2,
    ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { generateStyledQrDataUrl } from "@/modules/mosques/presentation/utils/styledQrGenerator";
import { buildProfileUrl } from "@/sections/approvals/utils/approvalsHelpers";
import { Button } from "@/shared-ui/components/Button";
import { LtmnuLogo, NahdlatulUlamaLogo } from "@/shared-ui/components/Icons";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";

interface VerifiedMosqueQrPanelProps {
    readonly mosque: AdminMosqueSummaryDTO;
    readonly onOpenPdfPage: () => void;
}

export function VerifiedMosqueQrPanel({ mosque, onOpenPdfPage }: VerifiedMosqueQrPanelProps) {
    const [qrDataUrl, setQrDataUrl] = useState<string>("");

    useEffect(() => {
        let active = true;
        if (!mosque.ltmnuCode) {
            setQrDataUrl("");
            return;
        }

        const verifyUrl = buildProfileUrl(mosque.ltmnuCode);

        generateStyledQrDataUrl({
            data: verifyUrl,
            size: 320,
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

    const registrationYear = mosque.verifiedAt
        ? new Date(mosque.verifiedAt).getFullYear()
        : new Date().getFullYear();

    const handleDownloadPng = () => {
        if (!qrDataUrl) return;
        const link = document.createElement("a");
        link.href = qrDataUrl;
        link.download = `QR-${mosque.ltmnuCode}.png`;
        link.click();
        showSuccessToast(`QR Code ${mosque.ltmnuCode} (PNG) berhasil diunduh.`);
    };

    const handleCopyProfileLink = async () => {
        const url = buildProfileUrl(mosque.ltmnuCode);
        try {
            await navigator.clipboard.writeText(url);
            showSuccessToast("Tautan profil masjid berhasil disalin.");
        } catch {
            showErrorToast("Gagal menyalin tautan profil.");
        }
    };

    const handleShareWhatsApp = () => {
        const url = buildProfileUrl(mosque.ltmnuCode);
        const text = `Profil & QR Code ${mosque.name} (${mosque.ltmnuCode}): ${url}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
    };

    return (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
            {/* Kartu QR Lanskap */}
            <div className="xl:col-span-8">
                <article
                    aria-label="Kartu QR Code Registrasi Masjid LTMNU"
                    className="flex flex-col overflow-hidden rounded-[22px] border-[3px] border-[#064d36] bg-white shadow-sm"
                >
                    <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-12 sm:p-5">
                        <div className="flex min-w-0 flex-col justify-between gap-3 sm:col-span-7">
                            <div className="flex items-center gap-2.5">
                                <div className="flex h-12 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#064d36]/20 bg-white p-0.5">
                                    <LtmnuLogo className="h-full w-full object-contain" />
                                </div>
                                <div className="h-10 w-0.5 shrink-0 bg-[#064d36]" aria-hidden="true" />
                                <div className="min-w-0">
                                    <p className="font-display text-base font-extrabold leading-none tracking-tight text-[#064d36] sm:text-lg">
                                        LTM NU
                                    </p>
                                    <p className="mt-0.5 text-[10px] font-extrabold tracking-wide text-[#172b24] uppercase sm:text-xs">
                                        KOTA TANGERANG
                                    </p>
                                    <p className="text-[9px] font-semibold tracking-wide text-[#475569] uppercase">
                                        LEMBAGA TAK&apos;MIR MASJID NAHDLATUL ULAMA
                                    </p>
                                </div>
                            </div>

                            <div className="min-w-0 text-left">
                                <h5 className="break-words font-display text-base font-extrabold leading-tight tracking-tight text-[#064d36] uppercase sm:text-lg">
                                    {mosque.name}
                                </h5>

                                <div className="my-2 flex items-center gap-2" aria-hidden="true">
                                    <span className="h-px flex-1 bg-[#064d36]/35" />
                                    <span className="h-2 w-2 rounded-full bg-[#064d36]" />
                                    <span className="h-px flex-1 bg-[#064d36]/35" />
                                </div>

                                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#172b24]">
                                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#064d36]" strokeWidth={2} />
                                    <span>{mosque.districtName}, Kota Tangerang, Banten</span>
                                </p>
                            </div>

                            <div className="flex items-center gap-2.5 rounded-xl bg-[#064d36] px-3 py-2 text-white">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-white">
                                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs font-extrabold leading-tight tracking-wide uppercase">
                                        TERDAFTAR &amp; TERVERIFIKASI
                                    </p>
                                    <p className="mt-0.5 text-[9px] font-semibold tracking-wider text-emerald-100 uppercase">
                                        LTM NU KOTA TANGERANG
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-1 rounded-xl bg-[#f1f5f9] p-2.5 text-[11px]">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                                        <IdCard className="h-3.5 w-3.5 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                                        <span>ID REGISTRASI</span>
                                    </span>
                                    <span className="font-mono font-extrabold text-[#172b24]">
                                        {mosque.ltmnuCode}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                                        <Calendar className="h-3.5 w-3.5 shrink-0 text-[#064d36]" strokeWidth={1.75} />
                                        <span>TAHUN REGISTRASI</span>
                                    </span>
                                    <span className="tabular-nums font-extrabold text-[#172b24]">
                                        {registrationYear}
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="inline-flex items-center gap-1.5 font-semibold text-[#475569]">
                                        <ShieldCheck
                                            className="h-3.5 w-3.5 shrink-0 text-[#064d36]"
                                            strokeWidth={1.75}
                                        />
                                        <span>STATUS</span>
                                    </span>
                                    <span className="font-extrabold text-[#064d36]">TERVERIFIKASI</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col overflow-hidden rounded-2xl border-2 border-[#064d36] bg-white sm:col-span-5">
                            <div className="bg-[#064d36] px-3 py-2 text-center">
                                <p className="text-xs font-extrabold tracking-wider text-white uppercase">
                                    SCAN DI SINI
                                </p>
                            </div>

                            <div className="flex flex-1 flex-col items-center justify-center gap-2 p-3">
                                <div className="relative flex h-32 w-32 items-center justify-center overflow-hidden rounded-2xl bg-white p-1">
                                    {qrDataUrl ? (
                                        <Image
                                            src={qrDataUrl}
                                            alt={`QR Code ${mosque.ltmnuCode}`}
                                            width={128}
                                            height={128}
                                            unoptimized
                                            className="h-full w-full object-contain"
                                        />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center rounded-lg bg-[#f4f7f5] text-[11px] text-[#64748b]">
                                            Memuat QR Code...
                                        </div>
                                    )}
                                    <div
                                        aria-hidden="true"
                                        className="pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-lg border-2 border-white bg-[#064d36] p-1 text-white shadow-xs"
                                    >
                                        <NahdlatulUlamaLogo className="h-full w-full text-white [&_circle]:!fill-white [&_path]:!fill-white [&_polygon]:!fill-white [&_rect]:!fill-white" />
                                    </div>
                                </div>

                                <div className="w-full rounded-full bg-[#064d36] px-2.5 py-1 text-center">
                                    <span className="font-mono text-[10px] font-extrabold tracking-wider text-white">
                                        {mosque.ltmnuCode}
                                    </span>
                                </div>

                                <p className="text-center text-[10px] leading-tight text-[#475569]">
                                    Scan QR Code untuk melihat profil data masjid
                                </p>
                            </div>
                        </div>
                    </div>

                    <footer className="flex flex-wrap items-center justify-between gap-2 bg-[#064d36] px-4 py-2 text-[10px] font-medium text-white">
                        <span>&ldquo;Bersama Takmir; Menjaga Tradisi, Menggerakkan Peradaban&rdquo;</span>
                        <span>www.ltmnukotatangerang.com</span>
                    </footer>
                </article>
            </div>

            {/* Panel Generate & Kelola QR Code */}
            <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-4 xl:col-span-4">
                <div className="space-y-2.5">
                    <h4 className="text-sm font-bold text-[#172b24]">Generate &amp; Kelola QR Code</h4>

                    <Button
                        type="button"
                        variant="filled"
                        color="primary"
                        size="sm"
                        fullWidth
                        leftIcon={Download}
                        disabled={!qrDataUrl}
                        onClick={handleDownloadPng}
                    >
                        Unduh QR Code (PNG)
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        color="secondary"
                        size="sm"
                        fullWidth
                        leftIcon={Printer}
                        onClick={onOpenPdfPage}
                    >
                        Unduh PDF / Cetak
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        color="secondary"
                        size="sm"
                        fullWidth
                        leftIcon={Copy}
                        onClick={() => void handleCopyProfileLink()}
                    >
                        Salin Tautan Profil
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        color="secondary"
                        size="sm"
                        fullWidth
                        leftIcon={Share2}
                        onClick={handleShareWhatsApp}
                    >
                        Bagikan ke WhatsApp
                    </Button>
                </div>

                <p className="border-t border-[#e2e8f0] pt-3 text-[11px] leading-relaxed text-[#64748b]">
                    QR Code aktif untuk verifikasi profil masjid dengan ID{" "}
                    <span className="font-mono font-semibold text-[#172b24]">{mosque.ltmnuCode}</span>.
                </p>
            </div>
        </div>
    );
}