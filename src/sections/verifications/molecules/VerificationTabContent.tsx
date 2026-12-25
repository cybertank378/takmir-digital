"use client";

import { ExternalLink, FileText } from "lucide-react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DetailTabKey } from "@/sections/verifications/utils/verificationsHelpers";
import { Button } from "@/shared-ui/components/Button";

interface VerificationTabContentProps {
  readonly selected: AdminMosqueSummaryDTO;
  readonly activeTab: DetailTabKey;
  readonly onOpenMosqueDetail: () => void;
}

export function VerificationTabContent({
  selected,
  activeTab,
  onOpenMosqueDetail,
}: VerificationTabContentProps) {
  const hasCoordinates =
    typeof selected.latitude === "number" &&
    Number.isFinite(selected.latitude) &&
    typeof selected.longitude === "number" &&
    Number.isFinite(selected.longitude);

  return (
    <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 md:col-span-7">
      {activeTab === "identity" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Identitas &amp; Registrasi</h4>
          <p>
            <span className="text-[#64748b]">Nama Masjid: </span>
            <span className="font-semibold text-[#172b24]">{selected.name}</span>
          </p>
          <p>
            <span className="text-[#64748b]">Jenis Tempat Ibadah: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.type === "MUSHOLLA" ? "Musholla" : "Masjid"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Tahun Berdiri: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.foundedYear ?? "Belum diisi"}
            </span>
          </p>
        </div>
      ) : null}

      {activeTab === "affiliation" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Nilai Aswaja &amp; Afiliasi</h4>
          <p>
            <span className="text-[#64748b]">Afiliasi: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.keNuanIdentity?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Pedoman Fiqh: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.fiqhMadzhab?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Pedoman Aqidah: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.aqidahGuideline?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Rujukan Tasawuf: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.tasawufReference?.trim() || "Belum diisi"}
            </span>
          </p>
        </div>
      ) : null}

      {activeTab === "typology" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Tipologi &amp; Karakteristik</h4>
          <p>
            <span className="text-[#64748b]">Tipologi: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.typology?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Kapasitas: </span>
            <span className="font-semibold text-[#172b24]">
              {typeof selected.capacity === "number"
                ? `${selected.capacity} jamaah`
                : "Belum diisi"}
            </span>
          </p>
        </div>
      ) : null}

      {activeTab === "location" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Lokasi &amp; Kontak</h4>
          <p>
            <span className="text-[#64748b]">Kecamatan: </span>
            <span className="font-semibold text-[#172b24]">{selected.districtName}</span>
          </p>
          <p>
            <span className="text-[#64748b]">Alamat: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.fullAddress?.trim() ||
                `Kel. ${selected.subDistrictName}, Kec. ${selected.districtName}`}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Koordinat: </span>
            <span className="font-semibold text-[#172b24]">
              {hasCoordinates ? "Tersedia" : "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Kontak: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.phone?.trim() || selected.email?.trim() || "Belum diisi"}
            </span>
          </p>
        </div>
      ) : null}

      {activeTab === "history" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Sejarah &amp; Kepemilikan</h4>
          <p>
            <span className="text-[#64748b]">Status Kepemilikan: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.landStatus?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Status Bangunan: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.buildingStatus?.trim() || "Belum diisi"}
            </span>
          </p>
          <p>
            <span className="text-[#64748b]">Sejarah: </span>
            <span className="font-semibold text-[#172b24]">
              {selected.history?.trim() || "Belum diisi"}
            </span>
          </p>
        </div>
      ) : null}

      {activeTab === "documentation" ? (
        <div className="space-y-2 text-xs">
          <h4 className="text-sm font-bold text-[#172b24]">Dokumentasi</h4>
          <p className="flex items-center gap-1.5 text-[#172b24]">
            <FileText className="h-3.5 w-3.5 text-[#16734f]" aria-hidden="true" />
            <span>
              Dokumentasi: Foto masjid dan dokumen pendukung ({selected.documentCount ?? 0} berkas
              terunggah)
            </span>
          </p>
          <Button
            type="button"
            variant="label"
            color="primary"
            size="sm"
            rightIcon={ExternalLink}
            onClick={onOpenMosqueDetail}
          >
            Lihat berkas di Detail Masjid
          </Button>
        </div>
      ) : null}
    </div>
  );
}
