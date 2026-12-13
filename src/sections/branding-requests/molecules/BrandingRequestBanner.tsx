import { QrCode } from "lucide-react";

interface BrandingRequestBannerProps {
    readonly mosqueName: string;
    readonly ltmnuCode: string;
}

export function BrandingRequestBanner({
    mosqueName,
    ltmnuCode,
}: BrandingRequestBannerProps) {
    return (
        <div className="flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
                <QrCode className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />
            </div>

            <div className="min-w-0 flex-1">
                <strong className="block truncate text-base font-bold text-[#172b24]">
                    {mosqueName}
                </strong>
                <small className="text-xs text-[#64748b]">
                    Formulir pengajuan QR LTMNU dan plang/papanisasi
                </small>
            </div>

            <span className="shrink-0 rounded-full bg-[#eaf5ef] px-3 py-1.5 text-xs font-bold text-[#16734f]">
                {ltmnuCode}
            </span>
        </div>
    );
}