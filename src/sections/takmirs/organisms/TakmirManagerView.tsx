"use client";

import { Building2, Landmark, Pencil, Plus, Trash2, Users } from "lucide-react";
import { type FormEvent, useMemo, useRef, useState } from "react";
import {
  type DomainNuOrgType,
  NU_ORG_CATALOG,
  type TakmirDTO,
  type TakmirNuAmanahDTO,
} from "@/modules/takmirs/domain/types/TakmirTypes";
import { useTakmirsApi } from "@/modules/takmirs/presentation/hooks/useTakmirsApi";
import { Button } from "@/shared-ui/components/Button";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextArea } from "@/shared-ui/components/TextArea";
import { TextInput } from "@/shared-ui/components/TextInput";

export interface TakmirReferenceLists {
  readonly lastEducation: readonly string[];
  readonly primaryRoles: readonly string[];
  readonly bidangList: readonly string[];
  readonly competencies: readonly string[];
}

interface TakmirManagerViewProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly initialTakmirs: readonly TakmirDTO[];
  readonly initialAmanahs: readonly TakmirNuAmanahDTO[];
  readonly references: TakmirReferenceLists;
}

const FALLBACK_EDUCATION = [
  "SD/MI",
  "SMP/MTs",
  "SMA/MA/SMK",
  "D1/D2/D3",
  "S1",
  "S2",
  "S3",
  "Lainnya",
];

const FALLBACK_ROLES = [
  "Ketua",
  "Wakil Ketua",
  "Sekretaris",
  "Wakil Sekretaris",
  "Bendahara",
  "Wakil Bendahara",
  "Koordinator Bidang",
  "Anggota",
  "Lainnya",
];

const FALLBACK_BIDANG = [
  "Idarah",
  "Imarah",
  "Riayah",
  "Dakwah",
  "Pendidikan",
  "Sosial",
  "Pemberdayaan",
  "Lainnya",
];

const FALLBACK_COMPETENCIES = [
  "Administrasi",
  "Manajemen organisasi",
  "Keuangan",
  "Dakwah",
  "Pendidikan",
  "Teknologi informasi",
  "Desain grafis",
  "Komunikasi",
  "Pengelolaan aset",
  "Pemeliharaan bangunan",
];

const PRESET_SERVICE_PERIODS = ["2026-2031", "2021-2026", "2016-2021"] as const;

function toggleItem(list: readonly string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function toDateInputValue(value: Date | string | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  }
  if (typeof value === "string") {
    return value.slice(0, 10);
  }
  return "";
}

function formatOrgTypeBadge(type: DomainNuOrgType): string {
  if (type === "NU") return "NU";
  if (type === "BANOM") return "Banom";
  return "Lembaga";
}

export function TakmirManagerView({
  mosqueId,
  mosqueName,
  ltmnuCode,
  initialTakmirs,
  initialAmanahs,
  references,
}: TakmirManagerViewProps) {
  const takmirsApi = useTakmirsApi();
  const takmirFormRef = useRef<HTMLFormElement>(null);

  const [activeTab, setActiveTab] = useState<"takmirs" | "amanah">("takmirs");
  const [takmirs, setTakmirs] = useState<readonly TakmirDTO[]>(initialTakmirs);
  const [amanahs, setAmanahs] = useState<readonly TakmirNuAmanahDTO[]>(initialAmanahs);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const educationOptions = useMemo(
    () => (references.lastEducation.length > 0 ? references.lastEducation : FALLBACK_EDUCATION),
    [references.lastEducation],
  );
  const roleOptions = useMemo(
    () => (references.primaryRoles.length > 0 ? references.primaryRoles : FALLBACK_ROLES),
    [references.primaryRoles],
  );
  const bidangOptions = useMemo(
    () => (references.bidangList.length > 0 ? references.bidangList : FALLBACK_BIDANG),
    [references.bidangList],
  );
  const competencyOptions = useMemo(
    () => (references.competencies.length > 0 ? references.competencies : FALLBACK_COMPETENCIES),
    [references.competencies],
  );

  // Inline Takmir Form State
  const [editingTakmir, setEditingTakmir] = useState<TakmirDTO | null>(null);
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [lastEducation, setLastEducation] = useState("");
  const [pesantrenEducation, setPesantrenEducation] = useState(false);
  const [pesantrenName, setPesantrenName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [primaryRole, setPrimaryRole] = useState("");
  const [bidang, setBidang] = useState<string[]>([]);
  const [additionalTasks, setAdditionalTasks] = useState("");
  const [servicePeriodChoice, setServicePeriodChoice] = useState("2026-2031");
  const [customServicePeriod, setCustomServicePeriod] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [competencies, setCompetencies] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Confirm Delete Modals
  const [deletingTakmir, setDeletingTakmir] = useState<TakmirDTO | null>(null);
  const [deletingAmanah, setDeletingAmanah] = useState<TakmirNuAmanahDTO | null>(null);

  // NU Amanah Form State
  const [selectedTakmirId, setSelectedTakmirId] = useState("");
  const [orgType, setOrgType] = useState<DomainNuOrgType | "">("");
  const [orgName, setOrgName] = useState("");
  const [orgLevel, setOrgLevel] = useState("");
  const [amanahPosition, setAmanahPosition] = useState("");
  const [amanahPeriod, setAmanahPeriod] = useState("");
  const [amanahNotes, setAmanahNotes] = useState("");

  const resetTakmirForm = () => {
    setEditingTakmir(null);
    setFullName("");
    setGender("");
    setBirthPlace("");
    setBirthDate("");
    setLastEducation("");
    setPesantrenEducation(false);
    setPesantrenName("");
    setPhone("");
    setAddress("");
    setPrimaryRole("");
    setBidang([]);
    setAdditionalTasks("");
    setServicePeriodChoice("2026-2031");
    setCustomServicePeriod("");
    setIsActive(true);
    setCompetencies([]);
  };

  const handleStartAddTakmir = () => {
    resetTakmirForm();
    setFeedback(null);
    takmirFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEditTakmir = (t: TakmirDTO) => {
    setEditingTakmir(t);
    setFullName(t.fullName);
    setGender(t.gender ?? "");
    setBirthPlace(t.birthPlace ?? "");
    setBirthDate(toDateInputValue(t.birthDate));
    setLastEducation(t.lastEducation ?? "");
    setPesantrenEducation(t.pesantrenEducation);
    setPesantrenName(t.pesantrenName ?? "");
    setPhone(t.phone);
    setAddress(t.address ?? "");
    setPrimaryRole(t.position?.primaryRole ?? "");
    setBidang([...(t.position?.bidang ?? [])]);
    setAdditionalTasks(t.position?.additionalTasks ?? "");

    const period = t.position?.servicePeriod ?? "";
    const normalizedPeriod = period.replaceAll("–", "-");
    if (
      normalizedPeriod === "" ||
      PRESET_SERVICE_PERIODS.includes(normalizedPeriod as (typeof PRESET_SERVICE_PERIODS)[number])
    ) {
      setServicePeriodChoice(normalizedPeriod);
      setCustomServicePeriod("");
    } else {
      setServicePeriodChoice("Lainnya");
      setCustomServicePeriod(period);
    }

    setIsActive(t.position?.isActive ?? true);
    setCompetencies([...(t.position?.competencies ?? [])]);
    setFeedback(null);
    takmirFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reloadData = async () => {
    const [tRes, aRes] = await Promise.all([
      takmirsApi.listTakmirs(mosqueId),
      takmirsApi.listNuAmanah(mosqueId),
    ]);
    if (tRes.ok) {
      setTakmirs(tRes.data);
    }
    if (aRes.ok) {
      setAmanahs(aRes.data);
    }
  };

  const handleSaveTakmir = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!primaryRole) {
      setFeedback({
        ok: false,
        text: "Pilih jabatan utama terlebih dahulu.",
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    const resolvedPeriod =
      servicePeriodChoice === "Lainnya" ? customServicePeriod.trim() : servicePeriodChoice;

    try {
      const savedName = fullName.trim();
      const result = await takmirsApi.upsertTakmir(editingTakmir?.id ?? null, {
        mosqueId,
        fullName: savedName,
        gender: gender || null,
        birthPlace: birthPlace.trim() || null,
        birthDate: birthDate || null,
        lastEducation: lastEducation || null,
        pesantrenEducation,
        pesantrenName: pesantrenEducation ? pesantrenName.trim() || null : null,
        phone: phone.trim(),
        address: address.trim() || null,
        primaryRole,
        bidang,
        additionalTasks: additionalTasks.trim() || null,
        servicePeriod: resolvedPeriod || null,
        isActive,
        competencies,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal menyimpan data takmir.",
        });
        return;
      }

      const wasEditing = Boolean(editingTakmir);
      resetTakmirForm();
      await reloadData();
      setFeedback({
        ok: true,
        text: wasEditing
          ? `Perubahan data takmir "${savedName}" berhasil disimpan.`
          : `Data takmir "${savedName}" berhasil ditambahkan.`,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (t: TakmirDTO) => {
    const result = await takmirsApi.toggleStatus(t.id);
    if (result.ok) {
      await reloadData();
      if (editingTakmir?.id === t.id) {
        setIsActive((prev) => !prev);
      }
    }
  };

  const handleConfirmDeleteTakmir = async () => {
    if (!deletingTakmir) return;
    setIsSaving(true);
    try {
      const target = deletingTakmir;
      const result = await takmirsApi.softDeleteTakmir(target.id);
      if (result.ok) {
        setDeletingTakmir(null);
        if (editingTakmir?.id === target.id) {
          resetTakmirForm();
        }
        await reloadData();
        setFeedback({
          ok: true,
          text: `Data takmir "${target.fullName}" telah dihapus.`,
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAmanah = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedTakmirId || !orgType || !orgName || !orgLevel || !amanahPosition.trim()) {
      setFeedback({
        ok: false,
        text: "Lengkapi nama takmir dan data amanah organisasi.",
      });
      return;
    }

    setIsSaving(true);
    setFeedback(null);

    try {
      const result = await takmirsApi.addNuAmanah({
        mosqueId,
        takmirId: selectedTakmirId,
        orgType,
        orgName,
        orgLevel,
        position: amanahPosition.trim(),
        servicePeriod: amanahPeriod.trim() || null,
        notes: amanahNotes.trim() || null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mencatat amanah NU.",
        });
        return;
      }

      setOrgType("");
      setOrgName("");
      setOrgLevel("");
      setAmanahPosition("");
      setAmanahPeriod("");
      setAmanahNotes("");
      await reloadData();
      setFeedback({ ok: true, text: "Amanah organisasi NU berhasil ditambahkan." });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeleteAmanah = async () => {
    if (!deletingAmanah) return;
    setIsSaving(true);
    try {
      const target = deletingAmanah;
      const result = await takmirsApi.deleteNuAmanah(target.id);
      if (result.ok) {
        setDeletingAmanah(null);
        await reloadData();
        setFeedback({
          ok: true,
          text: `Amanah "${target.orgName}" berhasil dihapus.`,
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-7">
      {/* Header */}
      <header>
        <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.11em] text-[#16734f] uppercase">
          TakmirDigital · Pendataan Pengurus
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-[#172b24] sm:text-[27px]">
          Formulir Data Pengurus
        </h1>
        <p className="mt-1.5 text-sm text-[#64748b]">
          Pendataan takmir masjid dan pengurus yang berkhidmah di lingkungan Nahdlatul Ulama.
        </p>
      </header>

      {/* Banner Identitas Masjid */}
      <div className="mt-5 flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
          <Building2 className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-bold text-[#172b24] sm:text-base">
            {mosqueName}
          </strong>
          <small className="text-xs text-[#64748b]">
            Pendataan pengurus takmir dan amanah organisasi NU
          </small>
        </div>
        <span className="rounded-full bg-[#eaf5ef] px-3 py-1.5 text-xs font-bold text-[#16734f]">
          {ltmnuCode}
        </span>
      </div>

      {/* Tabs + Progress Bar */}
      <div className="mt-6 mb-4 grid grid-cols-2 gap-2.5" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "takmirs"}
          onClick={() => {
            setActiveTab("takmirs");
            setFeedback(null);
          }}
          className={`flex min-h-[66px] items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors sm:px-4 ${
            activeTab === "takmirs"
              ? "border-[#16734f] bg-[#eaf5ef] text-[#105b3f]"
              : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
          }`}
        >
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
              activeTab === "takmirs"
                ? "bg-[#d7ecdf] text-[#16734f]"
                : "bg-[#f1f5f9] text-[#475569]"
            }`}
          >
            <Users className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold sm:text-sm">
              Daftar Takmir ({takmirs.length})
            </span>
            <small className="block truncate text-[11px] font-normal text-[#64748b]">
              Data pengurus masjid
            </small>
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "amanah"}
          onClick={() => {
            setActiveTab("amanah");
            setFeedback(null);
          }}
          className={`flex min-h-[66px] items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors sm:px-4 ${
            activeTab === "amanah"
              ? "border-[#16734f] bg-[#eaf5ef] text-[#105b3f]"
              : "border-[#e2e8f0] bg-white text-[#475569] hover:bg-slate-50"
          }`}
        >
          <span
            className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
              activeTab === "amanah" ? "bg-[#d7ecdf] text-[#16734f]" : "bg-[#f1f5f9] text-[#475569]"
            }`}
          >
            <Landmark className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-xs font-bold sm:text-sm">
              Takmir Berkhidmah di NU ({amanahs.length})
            </span>
            <small className="block truncate text-[11px] font-normal text-[#64748b]">
              Amanah organisasi NU
            </small>
          </span>
        </button>
      </div>

      <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-[#e8eee9]">
        <div
          className={`h-full bg-[#16734f] transition-all duration-200 ${
            activeTab === "takmirs" ? "w-1/2" : "w-full"
          }`}
        />
      </div>

      {feedback ? (
        <div
          role="alert"
          className={`mb-5 rounded-xl border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {activeTab === "takmirs" ? (
        <section>
          <div className="mb-3.5 flex justify-end">
            <Button
              type="button"
              onClick={handleStartAddTakmir}
              leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
            >
              Tambah Data Takmir
            </Button>
          </div>

          <form ref={takmirFormRef} onSubmit={handleSaveTakmir} className="scroll-mt-6">
            <div className="mb-5">
              <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
                FORMULIR PENDATAAN
              </span>
              <h2 className="text-lg font-bold text-[#172b24]">
                {editingTakmir ? "Edit Data Takmir" : "Data Pribadi"}
              </h2>
              <p className="mt-1 text-sm text-[#64748b]">
                Isi identitas takmir, data yang sudah terinput ada di bagian paling bawah.
              </p>
            </div>

            {/* Block A: Data Pribadi */}
            <div className="mb-4 rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
              <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">A. Data Pribadi</h3>
              <div className="space-y-4">
                <TextInput
                  label="Nama Lengkap"
                  required
                  placeholder="Masukkan nama lengkap"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <SelectField
                    label="Jenis Kelamin"
                    placeholder="Pilih jenis kelamin"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    options={[
                      { value: "Laki-laki", label: "Laki-laki" },
                      { value: "Perempuan", label: "Perempuan" },
                    ]}
                  />
                  <TextInput
                    label="Tempat Lahir"
                    placeholder="Kota/kabupaten kelahiran"
                    value={birthPlace}
                    onChange={(e) => setBirthPlace(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextInput
                    label="Tanggal Lahir"
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                  />
                  <SelectField
                    label="Pendidikan Terakhir"
                    placeholder="Pilih pendidikan terakhir"
                    value={lastEducation}
                    onChange={(e) => setLastEducation(e.target.value)}
                    options={educationOptions.map((v) => ({ value: v, label: v }))}
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-sm font-semibold text-[#334155]">
                    Pendidikan Pesantren
                  </span>
                  <div className="flex flex-wrap gap-5 py-1">
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#334155]">
                      <input
                        type="radio"
                        name="pesantrenEducation"
                        checked={pesantrenEducation}
                        onChange={() => setPesantrenEducation(true)}
                        className="accent-[#16734f]"
                      />
                      <span>Pernah</span>
                    </label>
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#334155]">
                      <input
                        type="radio"
                        name="pesantrenEducation"
                        checked={!pesantrenEducation}
                        onChange={() => setPesantrenEducation(false)}
                        className="accent-[#16734f]"
                      />
                      <span>Tidak pernah</span>
                    </label>
                  </div>
                </div>

                {pesantrenEducation ? (
                  <TextInput
                    label="Nama Pesantren"
                    placeholder="Masukkan nama pesantren"
                    value={pesantrenName}
                    onChange={(e) => setPesantrenName(e.target.value)}
                  />
                ) : null}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <TextInput
                    label="Nomor Kontak / WhatsApp"
                    required
                    placeholder="08xxxxxxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                  <TextInput
                    label="Alamat"
                    placeholder="Alamat domisili"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Block B: Jabatan dan Organisasi di Masjid */}
            <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
              <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">
                B. Jabatan dan Organisasi di Masjid
              </h3>
              <div className="space-y-4">
                <SelectField
                  label="Jabatan Utama"
                  required
                  placeholder="Pilih jabatan utama"
                  value={primaryRole}
                  onChange={(e) => setPrimaryRole(e.target.value)}
                  options={roleOptions.map((v) => ({ value: v, label: v }))}
                />

                <div>
                  <span className="mb-2 block text-sm font-semibold text-[#334155]">
                    Bidang / Seksi
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {bidangOptions.map((b) => (
                      <label
                        key={b}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#e2e8f0] px-3 text-xs text-[#334155] transition-colors hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={bidang.includes(b)}
                          onChange={() => setBidang((prev) => toggleItem(prev, b))}
                          className="accent-[#16734f]"
                        />
                        <span>{b}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <TextArea
                  label="Tugas Tambahan"
                  rows={3}
                  placeholder="Tuliskan amanah atau tugas tambahan (jika ada)"
                  value={additionalTasks}
                  onChange={(e) => setAdditionalTasks(e.target.value)}
                />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <SelectField
                      label="Masa Khidmat"
                      placeholder="Pilih masa khidmat"
                      value={servicePeriodChoice}
                      onChange={(e) => setServicePeriodChoice(e.target.value)}
                      options={[
                        { value: "2026-2031", label: "2026-2031" },
                        { value: "2021-2026", label: "2021-2026" },
                        { value: "2016-2021", label: "2016-2021" },
                        { value: "Lainnya", label: "Lainnya" },
                      ]}
                    />
                    {servicePeriodChoice === "Lainnya" ? (
                      <TextInput
                        label="Masa Khidmat Lainnya"
                        placeholder="Contoh: 2024-2029"
                        value={customServicePeriod}
                        onChange={(e) => setCustomServicePeriod(e.target.value)}
                      />
                    ) : null}
                  </div>
                  <SelectField
                    label="Status"
                    value={isActive ? "Aktif" : "Nonaktif"}
                    onChange={(e) => setIsActive(e.target.value === "Aktif")}
                    options={[
                      { value: "Aktif", label: "Aktif" },
                      { value: "Nonaktif", label: "Nonaktif" },
                    ]}
                  />
                </div>

                <div>
                  <span className="mb-2 block text-sm font-semibold text-[#334155]">
                    Kompetensi / Keahlian
                  </span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {competencyOptions.map((c) => (
                      <label
                        key={c}
                        className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#e2e8f0] px-3 text-xs text-[#334155] transition-colors hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={competencies.includes(c)}
                          onChange={() => setCompetencies((prev) => toggleItem(prev, c))}
                          className="accent-[#16734f]"
                        />
                        <span>{c}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
              <span className="text-xs text-[#64748b]">
                Pastikan data pribadi dan jabatan sudah diisi dengan benar.
              </span>
              <div className="flex flex-wrap gap-2">
                {editingTakmir ? (
                  <Button type="button" variant="secondary" onClick={resetTakmirForm}>
                    Batal
                  </Button>
                ) : null}
                <Button type="submit" isLoading={isSaving}>
                  {editingTakmir ? "Simpan Perubahan" : "Simpan Data Takmir"}
                </Button>
              </div>
            </div>
          </form>

          {/* Daftar Takmir Masjid */}
          <div className="mt-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#172b24]">Daftar Takmir Masjid</h2>
                <p className="text-sm text-[#64748b]">Daftar takmir terdaftar pada masjid ini.</p>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={handleStartAddTakmir}
                leftIcon={<Plus className="h-3.5 w-3.5" strokeWidth={1.75} />}
              >
                Tambah Takmir
              </Button>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
              {takmirs.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#64748b]">Belum ada data takmir.</p>
              ) : (
                <div className="divide-y divide-[#e2e8f0]">
                  {takmirs.map((person) => {
                    const active = person.position?.isActive ?? true;
                    const bidangText =
                      person.position?.bidang && person.position.bidang.length > 0
                        ? person.position.bidang.join(", ")
                        : "-";
                    const periodText = person.position?.servicePeriod || "-";
                    return (
                      <div
                        key={person.id}
                        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-[#172b24]">{person.fullName}</div>
                          <div className="text-xs text-[#64748b]">
                            {person.position?.primaryRole ?? "-"} · {bidangText} · Masa Khidmat{" "}
                            {periodText}
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                              active ? "bg-[#eaf5ef] text-[#16734f]" : "bg-[#f1f5f9] text-[#64748b]"
                            }`}
                          >
                            {active ? "Aktif" : "Nonaktif"}
                          </span>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => void handleToggleStatus(person)}
                          >
                            {active ? "Nonaktifkan" : "Aktifkan"}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            onClick={() => handleEditTakmir(person)}
                            leftIcon={<Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            variant="danger"
                            onClick={() => setDeletingTakmir(person)}
                            leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                          >
                            Hapus
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      ) : (
        <section>
          <div className="mb-5">
            <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
              PENDATAAN AMANAH ORGANISASI
            </span>
            <h2 className="text-lg font-bold text-[#172b24]">Takmir Berkhidmah di NU</h2>
            <p className="mt-1 text-sm text-[#64748b]">
              Pilih nama dari Daftar Takmir. Data pribadi tidak perlu diisi ulang.
            </p>
          </div>

          <form onSubmit={handleAddAmanah}>
            <div className="mb-4 rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
              <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">A. Identitas Takmir</h3>
              <SelectField
                label="Nama Takmir"
                required
                placeholder="Pilih nama dari Daftar Takmir"
                value={selectedTakmirId}
                onChange={(e) => setSelectedTakmirId(e.target.value)}
                options={takmirs.map((t) => ({
                  value: t.id,
                  label: `${t.fullName} (${t.position?.primaryRole ?? "Takmir"})`,
                }))}
              />
              <p className="mt-1.5 text-xs text-[#64748b]">
                Nama diambil dari data Daftar Takmir yang sudah terdaftar.
              </p>
            </div>

            <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
              <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">B. Amanah Organisasi NU</h3>

              <SelectField
                label="Jenis Organisasi"
                required
                placeholder="Pilih jenis organisasi"
                value={orgType}
                onChange={(e) => {
                  const nextType = e.target.value as DomainNuOrgType | "";
                  setOrgType(nextType);
                  if (nextType) {
                    setOrgName("");
                    setOrgLevel("");
                  } else {
                    setOrgName("");
                    setOrgLevel("");
                  }
                }}
                options={[
                  { value: "NU", label: "Pengurus NU" },
                  { value: "BANOM", label: "Badan Otonom NU" },
                  { value: "LEMBAGA", label: "Lembaga NU" },
                ]}
              />

              {orgType ? (
                <div className="mt-4 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <SelectField
                      label="Nama Organisasi"
                      required
                      placeholder="Pilih organisasi"
                      value={orgName}
                      onChange={(e) => setOrgName(e.target.value)}
                      options={NU_ORG_CATALOG[orgType].orgNames.map((n) => ({
                        value: n,
                        label: n,
                      }))}
                    />
                    <SelectField
                      label="Tingkat Kepengurusan"
                      required
                      placeholder="Pilih tingkat"
                      value={orgLevel}
                      onChange={(e) => setOrgLevel(e.target.value)}
                      options={NU_ORG_CATALOG[orgType].levels.map((l) => ({
                        value: l,
                        label: l,
                      }))}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <TextInput
                      label="Jabatan"
                      required
                      placeholder="Contoh: Ketua, Sekretaris, Anggota"
                      value={amanahPosition}
                      onChange={(e) => setAmanahPosition(e.target.value)}
                    />
                    <TextInput
                      label="Masa Khidmat"
                      placeholder="Contoh: 2026-2031"
                      value={amanahPeriod}
                      onChange={(e) => setAmanahPeriod(e.target.value)}
                    />
                  </div>

                  <TextArea
                    label="Keterangan (opsional)"
                    rows={3}
                    placeholder="Keterangan tambahan"
                    value={amanahNotes}
                    onChange={(e) => setAmanahNotes(e.target.value)}
                  />
                </div>
              ) : null}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
              <span className="text-xs text-[#64748b]">
                Setiap amanah dicatat sebagai data tersendiri.
              </span>
              <Button
                type="submit"
                isLoading={isSaving}
                leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
              >
                Tambah Amanah
              </Button>
            </div>
          </form>

          {/* Riwayat Amanah NU */}
          <div className="mt-7">
            <div className="mb-3">
              <h2 className="text-lg font-bold text-[#172b24]">Riwayat Amanah NU</h2>
              <p className="text-sm text-[#64748b]">
                Satu takmir dapat memiliki beberapa amanah organisasi.
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#e2e8f0]">
              {amanahs.length === 0 ? (
                <p className="p-6 text-center text-sm text-[#64748b]">
                  Belum ada amanah NU yang ditambahkan.
                </p>
              ) : (
                <div className="divide-y divide-[#e2e8f0]">
                  {amanahs.map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-[#172b24]">{a.takmirName}</div>
                        <div className="text-xs text-[#64748b]">
                          {a.orgName} · {a.orgLevel} · {a.position}
                          {a.servicePeriod ? ` · ${a.servicePeriod}` : ""}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-bold text-[#16734f]">
                          {formatOrgTypeBadge(a.orgType)}
                        </span>
                        <Button
                          type="button"
                          variant="danger"
                          onClick={() => setDeletingAmanah(a)}
                          leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                        >
                          Hapus
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Modal Konfirmasi Hapus Takmir */}
      <ModalDialog
        isOpen={Boolean(deletingTakmir)}
        title="Konfirmasi Hapus Takmir"
        onClose={() => setDeletingTakmir(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingTakmir(null)}>
              Batal
            </Button>
            <Button variant="danger" isLoading={isSaving} onClick={handleConfirmDeleteTakmir}>
              Ya, Hapus Takmir
            </Button>
          </>
        }
      >
        <p>
          Apakah Anda yakin ingin menghapus data pengurus{" "}
          <strong>{deletingTakmir?.fullName}</strong>?
        </p>
      </ModalDialog>

      {/* Modal Konfirmasi Hapus Amanah NU */}
      <ModalDialog
        isOpen={Boolean(deletingAmanah)}
        title="Konfirmasi Hapus Amanah NU"
        onClose={() => setDeletingAmanah(null)}
        footer={
          <>
            <Button variant="outline" onClick={() => setDeletingAmanah(null)}>
              Batal
            </Button>
            <Button variant="danger" isLoading={isSaving} onClick={handleConfirmDeleteAmanah}>
              Ya, Hapus Amanah
            </Button>
          </>
        }
      >
        <p>
          Apakah Anda yakin ingin menghapus amanah <strong>{deletingAmanah?.orgName}</strong> milik{" "}
          <strong>{deletingAmanah?.takmirName}</strong>?
        </p>
      </ModalDialog>
    </div>
  );
}
