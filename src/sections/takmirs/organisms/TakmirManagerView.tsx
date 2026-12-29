"use client";

import { Landmark, Plus } from "lucide-react";
import { type SubmitEvent, useCallback, useMemo, useRef, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import type {
  DomainNuOrgType,
  TakmirDTO,
  TakmirNuAmanahDTO,
} from "@/modules/takmirs/domain/types/TakmirTypes";
import { useTakmirsApi } from "@/modules/takmirs/presentation/hooks/useTakmirsApi";
import { AmanahFormCard, type AmanahFormValues } from "@/sections/takmirs/molecules/AmanahFormCard";
import { AmanahListCard } from "@/sections/takmirs/molecules/AmanahListCard";
import { TakmirFormCard, type TakmirFormValues } from "@/sections/takmirs/molecules/TakmirFormCard";
import { TakmirListCard } from "@/sections/takmirs/molecules/TakmirListCard";
import { Button } from "@/shared-ui/components/Button";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import { MasjidIcon, PengurusIcon } from "@/shared-ui/components/Icons";
import { Modal } from "@/shared-ui/components/Modal";
import Tabs from "@/shared-ui/components/Tabs";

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

const EMPTY_TAKMIR_FORM: TakmirFormValues = {
  fullName: "",
  gender: "",
  birthPlace: "",
  birthDate: "",
  lastEducation: "",
  pesantrenEducation: false,
  pesantrenName: "",
  phone: "",
  address: "",
  primaryRole: "",
  bidang: [],
  additionalTasks: "",
  servicePeriod: "",
  isActive: true,
  competencies: [],
};

const EMPTY_AMANAH_FORM: AmanahFormValues = {
  selectedTakmirId: "",
  orgType: "",
  orgName: "",
  orgLevel: "",
  position: "",
  servicePeriod: "",
  notes: "",
};

function toggleItem(list: readonly string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

function toDateInputValue(value: Date | string | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date)
    return Number.isNaN(value.getTime()) ? "" : value.toISOString().slice(0, 10);
  return typeof value === "string" ? value.slice(0, 10) : "";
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
  const [feedback, setFeedback] = useState<{ readonly ok: boolean; readonly text: string } | null>(
    null,
  );
  const [editingTakmir, setEditingTakmir] = useState<TakmirDTO | null>(null);
  const [takmirForm, setTakmirForm] = useState<TakmirFormValues>(EMPTY_TAKMIR_FORM);
  const [amanahForm, setAmanahForm] = useState<AmanahFormValues>(EMPTY_AMANAH_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingTakmir, setDeletingTakmir] = useState<TakmirDTO | null>(null);

  const takmirInitialValues = useMemo<TakmirFormValues>(() => {
    if (!editingTakmir) return EMPTY_TAKMIR_FORM;
    return {
      fullName: editingTakmir.fullName,
      gender: editingTakmir.gender ?? "",
      birthPlace: editingTakmir.birthPlace ?? "",
      birthDate: toDateInputValue(editingTakmir.birthDate),
      lastEducation: editingTakmir.lastEducation ?? "",
      pesantrenEducation: editingTakmir.pesantrenEducation,
      pesantrenName: editingTakmir.pesantrenName ?? "",
      phone: editingTakmir.phone,
      address: editingTakmir.address ?? "",
      primaryRole: editingTakmir.position?.primaryRole ?? "",
      bidang: [...(editingTakmir.position?.bidang ?? [])],
      additionalTasks: editingTakmir.position?.additionalTasks ?? "",
      servicePeriod: editingTakmir.position?.servicePeriod ?? "",
      isActive: editingTakmir.position?.isActive ?? true,
      competencies: [...(editingTakmir.position?.competencies ?? [])],
    };
  }, [editingTakmir]);

  const handleRestoreTakmirDraft = useCallback((restored: TakmirFormValues) => {
    setTakmirForm(restored);
  }, []);

  const takmirDraft = useFormDraft({
    formKey: editingTakmir ? `takmir-edit:${editingTakmir.id}` : "takmir-create",
    mosqueId,
    values: takmirForm,
    initialValues: takmirInitialValues,
    serverUpdatedAt: editingTakmir?.updatedAt ?? null,
    onRestore: handleRestoreTakmirDraft,
  });

  const handleRestoreAmanahDraft = useCallback((restored: AmanahFormValues) => {
    setAmanahForm(restored);
  }, []);

  const amanahDraft = useFormDraft({
    formKey: "takmir-amanah",
    mosqueId,
    values: amanahForm,
    initialValues: EMPTY_AMANAH_FORM,
    onRestore: handleRestoreAmanahDraft,
  });
  const [deletingAmanah, setDeletingAmanah] = useState<TakmirNuAmanahDTO | null>(null);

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

  const resetTakmirForm = () => {
    setEditingTakmir(null);
    setTakmirForm(EMPTY_TAKMIR_FORM);
  };

  const handleStartAddTakmir = () => {
    resetTakmirForm();
    setFeedback(null);
    takmirFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleEditTakmir = (t: TakmirDTO) => {
    setEditingTakmir(t);
    setTakmirForm({
      fullName: t.fullName,
      gender: t.gender ?? "",
      birthPlace: t.birthPlace ?? "",
      birthDate: toDateInputValue(t.birthDate),
      lastEducation: t.lastEducation ?? "",
      pesantrenEducation: t.pesantrenEducation,
      pesantrenName: t.pesantrenName ?? "",
      phone: t.phone,
      address: t.address ?? "",
      primaryRole: t.position?.primaryRole ?? "",
      bidang: [...(t.position?.bidang ?? [])],
      additionalTasks: t.position?.additionalTasks ?? "",
      servicePeriod: t.position?.servicePeriod ?? "",
      isActive: t.position?.isActive ?? true,
      competencies: [...(t.position?.competencies ?? [])],
    });
    setFeedback(null);
    takmirFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const reloadData = async () => {
    const [tRes, aRes] = await Promise.all([
      takmirsApi.listTakmirs(mosqueId),
      takmirsApi.listNuAmanah(mosqueId),
    ]);
    if (tRes.ok) setTakmirs(tRes.data);
    if (aRes.ok) setAmanahs(aRes.data);
  };

  const handleSaveTakmir = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!takmirForm.primaryRole) {
      setFeedback({ ok: false, text: "Pilih jabatan utama terlebih dahulu." });
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      const savedName = takmirForm.fullName.trim();
      const result = await takmirsApi.upsertTakmir(editingTakmir?.id ?? null, {
        mosqueId,
        fullName: savedName,
        gender: takmirForm.gender || null,
        birthPlace: takmirForm.birthPlace.trim() || null,
        birthDate: takmirForm.birthDate || null,
        lastEducation: takmirForm.lastEducation || null,
        pesantrenEducation: takmirForm.pesantrenEducation,
        pesantrenName: takmirForm.pesantrenEducation
          ? takmirForm.pesantrenName.trim() || null
          : null,
        phone: takmirForm.phone.trim(),
        address: takmirForm.address.trim() || null,
        primaryRole: takmirForm.primaryRole,
        bidang: [...takmirForm.bidang],
        additionalTasks: takmirForm.additionalTasks.trim() || null,
        servicePeriod: takmirForm.servicePeriod.trim() || null,
        isActive: takmirForm.isActive,
        competencies: [...takmirForm.competencies],
      });

      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? "Gagal menyimpan data takmir." });
        return;
      }

      const wasEditing = Boolean(editingTakmir);
      await takmirDraft.clearDraft();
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
        setTakmirForm((prev) => ({ ...prev, isActive: !prev.isActive }));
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
        if (editingTakmir?.id === target.id) resetTakmirForm();
        await reloadData();
        setFeedback({ ok: true, text: `Data takmir "${target.fullName}" telah dihapus.` });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddAmanah = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !amanahForm.selectedTakmirId ||
      !amanahForm.orgType ||
      !amanahForm.orgName ||
      !amanahForm.orgLevel ||
      !amanahForm.position.trim()
    ) {
      setFeedback({ ok: false, text: "Lengkapi nama takmir dan data amanah organisasi." });
      return;
    }

    setIsSaving(true);
    setFeedback(null);
    try {
      const result = await takmirsApi.addNuAmanah({
        mosqueId,
        takmirId: amanahForm.selectedTakmirId,
        orgType: amanahForm.orgType,
        orgName: amanahForm.orgName,
        orgLevel: amanahForm.orgLevel,
        position: amanahForm.position.trim(),
        servicePeriod: amanahForm.servicePeriod.trim() || null,
        notes: amanahForm.notes.trim() || null,
      });

      if (!result.ok) {
        setFeedback({ ok: false, text: result.message ?? "Gagal mencatat amanah NU." });
        return;
      }

      await amanahDraft.clearDraft();
      setAmanahForm((prev) => ({ ...EMPTY_AMANAH_FORM, selectedTakmirId: prev.selectedTakmirId }));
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
        setFeedback({ ok: true, text: `Amanah "${target.orgName}" berhasil dihapus.` });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-7">
      <header>
        <p className="mb-1.5 text-[11px] font-extrabold tracking-[0.11em] text-[#16734f] uppercase">
          TakmirDigital · Pendataan Takmir
        </p>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#172b24] sm:text-3xl">
          Data Pengurus Takmir &amp; Amanah NU
        </h1>
        <p className="mt-1.5 text-sm text-[#64748b]">
          Kelola data pengurus takmir masjid serta catatan amanah khidmah di lingkungan NU, Banom,
          dan Lembaga.
        </p>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-3.5 rounded-xl border border-[#e2e8f0] p-3.5">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#eaf5ef] text-[#16734f]">
          <MasjidIcon className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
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

      <Tabs
        className="mt-6 mb-4"
        variant="card"
        value={activeTab}
        onChange={(nextTab) => {
          setActiveTab(nextTab);
          setFeedback(null);
        }}
        items={[
          {
            value: "takmirs",
            label: `Daftar Takmir`,
            description: "Data takmir masjid",
            icon: <PengurusIcon className="h-6 w-6" strokeWidth={1.75} aria-hidden="true" />,
          },
          {
            value: "amanah",
            label: `Takmir Berkhidmah di NU`,
            description: "Amanah organisasi NU",
            icon: <Landmark className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />,
          },
        ]}
      />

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

          <DraftStatusBar
            status={takmirDraft.status}
            lastSavedAt={takmirDraft.lastSavedAt}
            isOffline={takmirDraft.isOffline}
            pendingDraft={takmirDraft.pendingDraft}
            onRestore={takmirDraft.restoreDraft}
            onDiscard={takmirDraft.discardDraft}
            className="mb-3"
          />

          <TakmirFormCard
            formRef={takmirFormRef}
            isEditing={Boolean(editingTakmir)}
            isSaving={isSaving}
            values={takmirForm}
            educationOptions={educationOptions}
            roleOptions={roleOptions}
            bidangOptions={bidangOptions}
            competencyOptions={competencyOptions}
            onChangeField={(field, value) => setTakmirForm((prev) => ({ ...prev, [field]: value }))}
            onToggleBidang={(item) =>
              setTakmirForm((prev) => ({ ...prev, bidang: toggleItem(prev.bidang, item) }))
            }
            onToggleCompetency={(item) =>
              setTakmirForm((prev) => ({
                ...prev,
                competencies: toggleItem(prev.competencies, item),
              }))
            }
            onCancelEdit={resetTakmirForm}
            onSubmit={handleSaveTakmir}
          />

          <TakmirListCard
            takmirs={takmirs}
            onAddClick={handleStartAddTakmir}
            onToggleStatus={(person) => void handleToggleStatus(person)}
            onEdit={handleEditTakmir}
            onDelete={setDeletingTakmir}
          />
        </section>
      ) : (
        <section>
          <DraftStatusBar
            status={amanahDraft.status}
            lastSavedAt={amanahDraft.lastSavedAt}
            isOffline={amanahDraft.isOffline}
            pendingDraft={amanahDraft.pendingDraft}
            onRestore={amanahDraft.restoreDraft}
            onDiscard={amanahDraft.discardDraft}
            className="mb-3"
          />

          <AmanahFormCard
            takmirs={takmirs}
            values={amanahForm}
            isSaving={isSaving}
            onChangeField={(field, value) => setAmanahForm((prev) => ({ ...prev, [field]: value }))}
            onOrgTypeChange={(nextType: DomainNuOrgType | "") =>
              setAmanahForm((prev) => ({
                ...prev,
                orgType: nextType,
                orgName: "",
                orgLevel: "",
              }))
            }
            onSubmit={handleAddAmanah}
          />

          <AmanahListCard amanahs={amanahs} onDelete={setDeletingAmanah} />
        </section>
      )}

      <Modal
        open={Boolean(deletingTakmir)}
        title="Konfirmasi Hapus Takmir"
        onClose={() => setDeletingTakmir(null)}
        onSubmit={handleConfirmDeleteTakmir}
        submitText="Ya, Hapus Takmir"
        submitColor="error"
        submitLoading={isSaving}
        cancelText="Batal"
      >
        <p>
          Apakah Anda yakin ingin menghapus data pengurus{" "}
          <strong>{deletingTakmir?.fullName}</strong>?
        </p>
      </Modal>

      <Modal
        open={Boolean(deletingAmanah)}
        title="Konfirmasi Hapus Amanah NU"
        onClose={() => setDeletingAmanah(null)}
        onSubmit={handleConfirmDeleteAmanah}
        submitText="Ya, Hapus Amanah"
        submitColor="error"
        submitLoading={isSaving}
        cancelText="Batal"
      >
        <p>
          Apakah Anda yakin ingin menghapus amanah <strong>{deletingAmanah?.orgName}</strong> milik{" "}
          <strong>{deletingAmanah?.takmirName}</strong>?
        </p>
      </Modal>
    </div>
  );
}
