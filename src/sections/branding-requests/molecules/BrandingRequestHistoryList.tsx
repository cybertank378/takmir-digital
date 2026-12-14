import { getBrandingRequestPackage } from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type { BrandingRequestDTO } from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { BrandingRequestsDetailCard } from "@/sections/branding-requests/molecules/BrandingRequestsDetailCard";

interface BrandingRequestHistoryListProps {
  readonly requests: readonly BrandingRequestDTO[];
}

export function BrandingRequestHistoryList({ requests }: BrandingRequestHistoryListProps) {
  return (
    <div className="mt-3">
      <div className="mb-3">
        <h3 className="text-base font-bold text-[#172b24]">
          Riwayat Pengajuan Publikasi, QR-LTMNU &amp; Papanisasi
        </h3>
        <p className="text-xs text-[#64748b]">
          Daftar permohonan publikasi dan identitas resmi yang telah diajukan oleh takmir masjid
          ini.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
        {requests.length === 0 ? (
          <p className="p-6 text-center text-sm text-[#64748b]">
            Belum ada pengajuan publikasi, Stiker QR-LTMNU, atau papanisasi. Pilih salah satu opsi
            di atas untuk mengajukan.
          </p>
        ) : (
          <div className="divide-y divide-[#e2e8f0]">
            {requests.map((req) => {
              const pkg = getBrandingRequestPackage(req.type);
              return (
                <div key={req.id} className="p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold text-[#172b24]">{pkg.title}</span>
                    <BrandingRequestsDetailCard
                      statusLabel={req.status}
                      isCompleted={req.status === "SELESAI"}
                    />
                  </div>

                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {pkg.scopes.map((scope) => (
                      <span
                        key={scope}
                        className="rounded-full bg-[#eaf5ef] px-2 py-0.5 text-[10px] font-semibold text-[#145b40]"
                      >
                        {scope}
                      </span>
                    ))}
                  </div>

                  {req.adminNotes ? (
                    <p className="mt-2 text-xs text-[#16734f]">
                      Catatan Admin LTMNU: {req.adminNotes}
                    </p>
                  ) : null}

                  <p suppressHydrationWarning className="mt-2 text-xs tabular-nums text-[#64748b]">
                    Diajukan:{" "}
                    {new Date(req.createdAt).toLocaleString("id-ID", {
                      timeZone: "Asia/Jakarta",
                    })}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
