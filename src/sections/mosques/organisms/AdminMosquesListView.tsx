"use client";

import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { MosquesTableView } from "@/sections/mosques/molecules/MosquesTableView";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

interface AdminMosquesListViewProps {
  initialMosques: readonly AdminMosqueSummaryDTO[];
  assignedDistrictName?: string | null;
}

export function AdminMosquesListView({
  initialMosques,
  assignedDistrictName,
}: AdminMosquesListViewProps) {
  const isDistrictLocked = Boolean(assignedDistrictName);
  const [search, setSearch] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("ALL");
  const [publicationFilter, setPublicationFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState(assignedDistrictName ?? "ALL");

  const districtOptions = useMemo(() => {
    if (assignedDistrictName) {
      return [
        {
          value: assignedDistrictName,
          label: `Kec. ${assignedDistrictName} (Wilayah Tugas)`,
        },
      ];
    }
    const names = Array.from(new Set(initialMosques.map((m) => m.districtName))).sort((a, b) =>
      a.localeCompare(b, "id"),
    );
    return [
      { value: "ALL", label: "Semua Kecamatan" },
      ...names.map((name) => ({ value: name, label: name })),
    ];
  }, [assignedDistrictName, initialMosques]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return initialMosques.filter((mosque) => {
      if (verificationFilter !== "ALL" && mosque.verificationStatus !== verificationFilter) {
        return false;
      }
      if (publicationFilter !== "ALL" && mosque.publicationStatus !== publicationFilter) {
        return false;
      }
      if (districtFilter !== "ALL" && mosque.districtName !== districtFilter) {
        return false;
      }
      if (!q) return true;
      return (
        mosque.name.toLowerCase().includes(q) ||
        (mosque.ltmnuCode ?? "").toLowerCase().includes(q) ||
        mosque.districtName.toLowerCase().includes(q) ||
        mosque.subDistrictName.toLowerCase().includes(q)
      );
    });
  }, [districtFilter, initialMosques, publicationFilter, search, verificationFilter]);

  return (
    <div className="space-y-6">
      <Card>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <TextField
              label="Cari Masjid / Kode LTMNU"
              placeholder="Nama masjid, desa, kode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search
              className="pointer-events-none absolute right-3 top-9 h-4 w-4 text-[#64748b]"
              strokeWidth={1.75}
            />
          </div>
          <SelectField
            label="Kecamatan"
            value={isDistrictLocked ? (assignedDistrictName ?? "ALL") : districtFilter}
            disabled={isDistrictLocked}
            onChange={(e) => {
              if (!isDistrictLocked) setDistrictFilter(e.target.value);
            }}
            options={districtOptions}
          />
          <SelectField
            label="Status Verifikasi"
            value={verificationFilter}
            onChange={(e) => setVerificationFilter(e.target.value)}
            options={[
              { value: "ALL", label: "Semua Status Verifikasi" },
              { value: "DIAJUKAN", label: "Diajukan" },
              { value: "DALAM_PEMERIKSAAN", label: "Dalam Pemeriksaan" },
              { value: "DIREKOMENDASIKAN", label: "Direkomendasikan" },
              { value: "PERLU_REVISI", label: "Perlu Revisi" },
              { value: "TERVERIFIKASI", label: "Terverifikasi" },
              { value: "DITOLAK", label: "Ditolak" },
              { value: "DRAFT", label: "Draft" },
            ]}
          />
          <SelectField
            label="Status Publikasi"
            value={publicationFilter}
            onChange={(e) => setPublicationFilter(e.target.value)}
            options={[
              { value: "ALL", label: "Semua Status Publikasi" },
              { value: "BELUM_DIAJUKAN", label: "Belum Diajukan" },
              { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Persetujuan" },
              { value: "DISETUJUI", label: "Dipublikasikan" },
              { value: "DITOLAK", label: "Ditolak" },
            ]}
          />
        </div>
      </Card>

      <Card
        title="Daftar Masjid & Musholla"
        subtitle={`Menampilkan ${filtered.length} dari ${initialMosques.length} entitas`}
        headerAction={
          search !== "" ||
          districtFilter !== "ALL" ||
          verificationFilter !== "ALL" ||
          publicationFilter !== "ALL" ? (
            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setDistrictFilter("ALL");
                setVerificationFilter("ALL");
                setPublicationFilter("ALL");
              }}
            >
              Reset Filter
            </Button>
          ) : null
        }
      >
        <MosquesTableView mosques={filtered} />
      </Card>
    </div>
  );
}
