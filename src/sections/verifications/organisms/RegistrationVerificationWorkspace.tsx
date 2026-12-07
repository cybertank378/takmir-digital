"use client";

import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Mail,
  MapPin,
  Phone,
  Search,
  XCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type {
  PaginatedRegistrationsDTO,
  PendingRegistrationDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { VerificationsHeroView } from "@/sections/verifications/molecules/VerificationsHeroView";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextArea } from "@/shared-ui/components/TextArea";
import { TextInput } from "@/shared-ui/components/TextInput";

interface RegistrationVerificationWorkspaceProps {
  readonly initialData: PaginatedRegistrationsDTO;
}

function getStatusBadge(status: string): {
  label: string;
  variant: "active" | "warning" | "neutral" | "danger" | "info";
} {
  switch (status) {
    case "AKTIF":
      return { label: "Aktif", variant: "active" };
    case "DITOLAK":
      return { label: "Ditolak", variant: "danger" };
    case "MENUNGGU_PERSETUJUAN":
      return { label: "Menunggu Verifikasi", variant: "warning" };
    default:
      return { label: status.replaceAll("_", " "), variant: "neutral" };
  }
}

function buildPageNumbers(current: number, totalPages: number): number[] {
  const maxVisible = 5;
  const half = Math.floor(maxVisible / 2);
  let start = Math.max(1, current - half);
  const end = Math.min(totalPages, start + maxVisible - 1);
  if (end - start + 1 < maxVisible) {
    start = Math.max(1, end - maxVisible + 1);
  }
  const pages: number[] = [];
  for (let i = start; i <= end; i++) {
    pages.push(i);
  }
  return pages;
}

export function RegistrationVerificationWorkspace({
  initialData,
}: RegistrationVerificationWorkspaceProps) {
  const { listRegistrations, decideRegistration } = useMosquesApi();
  const router = useRouter();

  const [data, setData] = useState<PaginatedRegistrationsDTO>(initialData);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(initialData.page);
  const [pageSize, setPageSize] = useState(initialData.pageSize);
  const [isLoadingList, setIsLoadingList] = useState(false);

  const isFirstRender = useRef(true);

  const [selected, setSelected] = useState<PendingRegistrationDTO | null>(null);
  const [notes, setNotes] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingDecision, setPendingDecision] = useState<"AKTIF" | "DITOLAK" | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchRegistrations = useCallback(
    async (params: {
      readonly search: string;
      readonly status: string;
      readonly page: number;
      readonly pageSize: number;
    }) => {
      setIsLoadingList(true);
      setErrorMessage(null);
      try {
        const result = await listRegistrations(params);
        if (result.ok) {
          setData(result.data);
        } else {
          setErrorMessage(result.message ?? "Gagal memuat daftar pendaftaran.");
        }
      } finally {
        setIsLoadingList(false);
      }
    },
    [listRegistrations],
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (
        debouncedSearch === "" &&
        statusFilter === "ALL" &&
        page === initialData.page &&
        pageSize === initialData.pageSize
      ) {
        return;
      }
    }

    void fetchRegistrations({
      search: debouncedSearch,
      status: statusFilter,
      page,
      pageSize,
    });
  }, [
    debouncedSearch,
    statusFilter,
    page,
    pageSize,
    initialData.page,
    initialData.pageSize,
    fetchRegistrations,
  ]);

  const openInspectModal = (item: PendingRegistrationDTO) => {
    setSelected(item);
    setNotes("");
    setPendingDecision(null);
    setErrorMessage(null);
  };

  const closeInspectModal = () => {
    setSelected(null);
    setNotes("");
    setPendingDecision(null);
  };

  const handleRequestDecision = (decision: "AKTIF" | "DITOLAK") => {
    setErrorMessage(null);
    if (!selected) return;
    if (notes.trim().length < 5) {
      setErrorMessage(
        "Catatan verifikasi wajib diisi minimal 5 karakter sebelum mengambil keputusan.",
      );
      return;
    }
    setPendingDecision(decision);
  };

  const handleConfirmDecision = async () => {
    if (!selected || !pendingDecision) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const result = await decideRegistration(selected.userId, pendingDecision, notes.trim());
      if (!result.ok) {
        setErrorMessage(result.message ?? "Gagal memproses keputusan pendaftaran.");
        setPendingDecision(null);
        return;
      }

      const decidedName = selected.name;
      const decisionLabel = pendingDecision === "AKTIF" ? "disetujui dan diaktifkan" : "ditolak";
      setSuccessMessage(`Akun pengurus "${decidedName}" berhasil ${decisionLabel}.`);
      closeInspectModal();

      await fetchRegistrations({
        search: debouncedSearch,
        status: statusFilter,
        page,
        pageSize,
      });
      router.refresh();
    } finally {
      setIsSubmitting(false);
    }
  };

  const startIndex = data.total === 0 ? 0 : (data.page - 1) * data.pageSize + 1;
  const endIndex = Math.min(data.page * data.pageSize, data.total);
  const pageNumbers = buildPageNumbers(data.page, data.totalPages);

  return (
    <div className="space-y-6">
      <VerificationsHeroView
        total={data.stats.total}
        waiting={data.stats.waiting}
        active={data.stats.active}
        rejected={data.stats.rejected}
      />

      {successMessage ? (
        <div
          role="alert"
          className="rounded-xl border border-[#16734f]/30 bg-[#eaf5ef] px-4 py-3 text-sm font-medium text-[#16734f]"
        >
          {successMessage}
        </div>
      ) : null}

      {errorMessage && !selected ? (
        <div
          role="alert"
          className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]"
        >
          {errorMessage}
        </div>
      ) : null}

      <Card
        title="Daftar Antrian Pendaftaran Akun Pengurus"
        subtitle="Gunakan pencarian, filter status, dan paginasi untuk meninjau pendaftaran pengurus masjid."
      >
        {/* Toolbar */}
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-6">
            <TextInput
              label="Cari Pendaftar atau Masjid"
              placeholder="Nama, email, username, masjid, atau kode LTMNU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search
              className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-[#64748b]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>

          <div className="md:col-span-3">
            <SelectField
              label="Filter Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              options={[
                { value: "ALL", label: "Semua Status" },
                { value: "MENUNGGU_PERSETUJUAN", label: "Menunggu Verifikasi" },
                { value: "AKTIF", label: "Aktif" },
                { value: "DITOLAK", label: "Ditolak" },
              ]}
            />
          </div>

          <div className="md:col-span-3">
            <SelectField
              label="Tampilkan per Halaman"
              value={String(pageSize)}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setPage(1);
              }}
              options={[
                { value: "10", label: "10 baris / halaman" },
                { value: "20", label: "20 baris / halaman" },
                { value: "50", label: "50 baris / halaman" },
              ]}
            />
          </div>
        </div>

        {/* Full-width Table */}
        <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50/80">
              <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
                <th className="px-4 py-3">Pengurus</th>
                <th className="px-4 py-3">Masjid / Musholla</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Tanggal Daftar</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0] bg-white">
              {isLoadingList ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748b]">
                    Memuat data pendaftaran...
                  </td>
                </tr>
              ) : data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-sm text-[#64748b]">
                    Tidak ada pendaftaran yang cocok dengan filter atau pencarian saat ini.
                  </td>
                </tr>
              ) : (
                data.items.map((item) => {
                  const badge = getStatusBadge(item.status);
                  return (
                    <tr key={item.userId} className="transition-colors hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-[#172b24]">{item.name}</p>
                        <p className="text-xs text-[#64748b]">
                          @{item.username} · {item.email}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        {item.mosque ? (
                          <div>
                            <p className="font-medium text-[#172b24]">{item.mosque.name}</p>
                            <p className="text-xs text-[#16734f]">
                              {item.mosque.type} · {item.mosque.ltmnuCode}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-[#64748b]">Belum terhubung</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#475569]">
                        {item.mosque
                          ? `${item.mosque.districtName} / ${item.mosque.subDistrictName}`
                          : "-"}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={badge.variant}>{badge.label}</Badge>
                      </td>
                      <td className="tabular-nums px-4 py-3.5 text-xs text-[#64748b]">
                        {new Date(item.createdAt).toLocaleDateString("id-ID", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => openInspectModal(item)}
                          leftIcon={<Eye className="h-3.5 w-3.5" strokeWidth={1.75} />}
                        >
                          Tinjau
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <p className="tabular-nums text-xs text-[#64748b]">
            Menampilkan <strong>{startIndex}</strong>-<strong>{endIndex}</strong> dari{" "}
            <strong>{data.total}</strong> pendaftar
          </p>

          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              disabled={data.page <= 1 || isLoadingList}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              leftIcon={<ChevronLeft className="h-4 w-4" strokeWidth={1.75} />}
            >
              Sebelumnya
            </Button>

            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                disabled={isLoadingList}
                onClick={() => setPage(pageNum)}
                className={`tabular-nums min-h-11 min-w-11 rounded-xl border px-3 text-xs font-bold transition-colors ${
                  pageNum === data.page
                    ? "border-[#16734f] bg-[#16734f] text-white"
                    : "border-[#e2e8f0] bg-white text-[#172b24] hover:bg-[#eaf5ef]"
                }`}
              >
                {pageNum}
              </button>
            ))}

            <Button
              type="button"
              variant="outline"
              disabled={data.page >= data.totalPages || isLoadingList}
              onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            >
              <span>Berikutnya</span>
              <ChevronRight className="ml-1 h-4 w-4" strokeWidth={1.75} />
            </Button>
          </div>
        </div>
      </Card>

      {/* Detail & Keputusan Modal */}
      <ModalDialog
        isOpen={Boolean(selected)}
        title={selected ? `Tinjau Pendaftaran: ${selected.name}` : "Tinjau Pendaftaran"}
        onClose={closeInspectModal}
      >
        {selected ? (
          <div className="space-y-4">
            {errorMessage ? (
              <div
                role="alert"
                className="rounded-xl border border-[#fecaca] bg-[#fef2f2] px-3.5 py-2.5 text-xs text-[#b91c1c]"
              >
                {errorMessage}
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e2e8f0] bg-slate-50/70 p-3.5">
              <div>
                <p className="text-sm font-bold text-[#172b24]">{selected.name}</p>
                <p className="text-xs text-[#64748b]">Username: @{selected.username}</p>
              </div>
              <Badge variant={getStatusBadge(selected.status).variant}>
                {getStatusBadge(selected.status).label}
              </Badge>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#e2e8f0] p-3">
                <p className="flex items-center gap-1.5 text-xs text-[#64748b]">
                  <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Email</span>
                </p>
                <p className="mt-1 break-all text-xs font-semibold text-[#172b24]">
                  {selected.email}
                </p>
              </div>
              <div className="rounded-xl border border-[#e2e8f0] p-3">
                <p className="flex items-center gap-1.5 text-xs text-[#64748b]">
                  <Phone className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Nomor Telepon</span>
                </p>
                <p className="tabular-nums mt-1 text-xs font-semibold text-[#172b24]">
                  {selected.phone || "-"}
                </p>
              </div>
            </div>

            {selected.mosque ? (
              <div className="space-y-2 rounded-xl border border-[#e2e8f0] p-3.5">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#172b24]">
                  <Building2 className="h-4 w-4 text-[#16734f]" strokeWidth={1.75} />
                  <span>Data Masjid / Musholla Terdaftar</span>
                </p>
                <div className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-[#64748b]">Nama:</span>
                    <p className="font-semibold text-[#172b24]">
                      {selected.mosque.name} ({selected.mosque.type})
                    </p>
                  </div>
                  <div>
                    <span className="text-[#64748b]">Kode LTMNU:</span>
                    <p className="font-semibold text-[#16734f]">{selected.mosque.ltmnuCode}</p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-[#64748b]">Kecamatan / Kelurahan:</span>
                    <p className="font-medium text-[#172b24]">
                      {selected.mosque.districtName} / {selected.mosque.subDistrictName}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="flex items-center gap-1 text-[#64748b]">
                      <MapPin className="h-3 w-3" strokeWidth={1.75} />
                      Alamat Lengkap:
                    </span>
                    <p className="font-medium text-[#172b24]">{selected.mosque.fullAddress}</p>
                  </div>
                </div>
              </div>
            ) : null}

            {selected.status === "MENUNGGU_PERSETUJUAN" ? (
              <div className="space-y-3 border-t border-[#e2e8f0] pt-3">
                <TextArea
                  label="Catatan Verifikasi Admin"
                  required
                  rows={3}
                  placeholder="Tuliskan alasan persetujuan atau penolakan akun pengurus..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />

                {pendingDecision ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-semibold">
                      Konfirmasi:{" "}
                      {pendingDecision === "AKTIF"
                        ? "Setujui dan aktifkan akun ini?"
                        : "Tolak pendaftaran akun ini?"}
                    </p>
                    <div className="mt-2.5 flex flex-wrap justify-end gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setPendingDecision(null)}
                      >
                        Batal
                      </Button>
                      <Button
                        type="button"
                        variant={pendingDecision === "AKTIF" ? "primary" : "danger"}
                        isLoading={isSubmitting}
                        onClick={handleConfirmDecision}
                      >
                        {pendingDecision === "AKTIF"
                          ? "Ya, Aktifkan Akun"
                          : "Ya, Tolak Pendaftaran"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => handleRequestDecision("DITOLAK")}
                      leftIcon={<XCircle className="h-4 w-4" strokeWidth={1.75} />}
                    >
                      Tolak Pendaftaran
                    </Button>
                    <Button
                      type="button"
                      onClick={() => handleRequestDecision("AKTIF")}
                      leftIcon={<CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />}
                    >
                      Setujui &amp; Aktifkan
                    </Button>
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#e2e8f0] bg-slate-50 px-3.5 py-2.5 text-xs text-[#64748b]">
                Pendaftaran ini sudah diproses dengan status{" "}
                <strong>{getStatusBadge(selected.status).label}</strong>.
              </div>
            )}
          </div>
        ) : null}
      </ModalDialog>
    </div>
  );
}
