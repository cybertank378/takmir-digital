import type {
    BrandingRequestDTO,
    DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { BrandingRequestsDetailCard } from "@/sections/branding-requests/molecules/BrandingRequestsDetailCard";

interface BrandingRequestHistoryListProps {
    readonly requests: readonly BrandingRequestDTO[];
}

const REQUEST_TYPE_LABELS: Record<DomainBrandingRequestType, string> = {
    QR_CODE_LTMNU: "QR Code LTMNU Kota Tangerang",
    PLANG_PAPANISASI: "Plang / Papanisasi Masjid/Mushollah NU",
};

export function BrandingRequestHistoryList({
    requests,
}: BrandingRequestHistoryListProps) {
    return (
        <div className="mt-3">
            <div className="mb-3">
                <h3 className="text-base font-bold text-[#172b24]">
                    Riwayat Pengajuan QR LTMNU & Plang
                </h3>
                <p className="text-xs text-[#64748b]">
                    Daftar permohonan identitas resmi yang telah diajukan oleh takmir
                    masjid ini.
                </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
                {requests.length === 0 ? (
                    <p className="p-6 text-center text-sm text-[#64748b]">
                        Belum ada pengajuan QR Code atau Plang. Pilih salah satu opsi di
                        atas untuk mengajukan.
                    </p>
                ) : (
                    <div className="divide-y divide-[#e2e8f0]">
                        {requests.map((req) => (
                            <div key={req.id} className="p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-sm font-bold text-[#172b24]">
                                        {REQUEST_TYPE_LABELS[req.type] ??
                                            "Plang / Papanisasi Masjid/Mushollah NU"}
                                    </span>
                                    <BrandingRequestsDetailCard
                                        statusLabel={req.status}
                                        isCompleted={req.status === "SELESAI"}
                                    />
                                </div>

                                {req.notes ? (
                                    <p className="mt-1.5 text-xs text-[#172b24]">
                                        Catatan Pengurus: {req.notes}
                                    </p>
                                ) : null}

                                {req.adminNotes ? (
                                    <p className="mt-1 text-xs text-[#16734f]">
                                        Catatan Admin LTMNU: {req.adminNotes}
                                    </p>
                                ) : null}

                                <p className="mt-2 text-xs tabular-nums text-[#64748b]">
                                    Diajukan: {new Date(req.createdAt).toLocaleString("id-ID")}
                                </p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}