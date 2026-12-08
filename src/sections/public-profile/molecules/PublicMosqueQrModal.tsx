"use client";

import Image from "next/image";
import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Button } from "@/shared-ui/components/Button";

interface PublicMosqueQrModalProps {
    readonly isOpen: boolean;
    readonly onClose: () => void;
    readonly mosqueName: string;
    readonly ltmnuCode: string;
    readonly profileUrl: string;
}

export function PublicMosqueQrModal({
    isOpen,
    onClose,
    mosqueName,
    ltmnuCode,
    profileUrl,
}: PublicMosqueQrModalProps) {
    const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        let active = true;

        QRCode.toDataURL(profileUrl, {
            width: 320,
            margin: 2,
            color: { dark: "#064e3b", light: "#ffffff" },
        })
            .then((url) => {
                if (active) setQrDataUrl(url);
            })
            .catch(() => {
                if (active) setQrDataUrl(null);
            });

        return () => {
            active = false;
        };
    }, [isOpen, profileUrl]);

    if (!isOpen) return null;

    const handleCopyLink = async () => {
        try {
            await navigator.clipboard.writeText(profileUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            setCopied(false);
        }
    };

    const handleDownloadQr = () => {
        if (!qrDataUrl) return;
        const link = document.createElement("a");
        link.href = qrDataUrl;
        link.download = `QR-${ltmnuCode}.png`;
        link.click();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
        >
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h2 id="qr-modal-title" className="text-lg font-bold text-slate-900">
                            QR Code Profil Resmi
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">{mosqueName}</p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        aria-label="Tutup modal QR"
                    >
                        ✕
                    </Button>
                </div>

                <div className="mt-5 flex flex-col items-center rounded-xl border border-emerald-100 bg-emerald-50/40 p-5">
                    {qrDataUrl ? (
                        <Image
                            src={qrDataUrl}
                            alt={`QR Code ${mosqueName}`}
                            width={224}
                            height={224}
                            unoptimized
                            className="h-56 w-56 rounded-lg bg-white p-2 shadow-xs"
                        />
                    ) : (
                        <div className="flex h-56 w-56 items-center justify-center rounded-lg bg-white text-sm text-slate-400">
                            Membuat QR Code...
                        </div>
                    )}
                    <span className="mt-3 rounded-full bg-emerald-100 px-3 py-1 font-mono text-xs font-semibold text-emerald-800">
                        {ltmnuCode}
                    </span>
                </div>

                <div className="mt-5 flex flex-col gap-2">
                    <Button
                        type="button"
                        variant="primary"
                        onClick={handleDownloadQr}
                        disabled={!qrDataUrl}
                        className="w-full"
                    >
                        Unduh QR Code (PNG)
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => void handleCopyLink()}
                        className="w-full"
                    >
                        {copied ? "Tautan Disalin!" : "Salin Tautan Profil"}
                    </Button>
                </div>
            </div>
        </div>
    );
}