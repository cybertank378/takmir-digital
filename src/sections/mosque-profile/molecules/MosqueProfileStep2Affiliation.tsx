"use client";

import { ArrowLeft, ArrowRight, Save } from "lucide-react";
import { type SubmitEvent, useCallback, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { type ReferenceGroups, toggleArrayItem } from "@/sections/mosque-profile/types";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import Checkbox from "@/shared-ui/components/Checkbox";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import { SelectField } from "@/shared-ui/components/SelectField";

interface Step2DraftValues {
  readonly keNuanIdentity: string;
  readonly strukturNu: string[];
  readonly amaliahAswaja: string[];
  readonly tradisiKegiatan: string[];
  readonly fiqhMadzhab: string;
  readonly aqidahGuideline: string;
  readonly tasawufReference: string;
}

interface MosqueProfileStep2AffiliationProps {
  readonly profile: MosqueProfileDTO;
  readonly references: ReferenceGroups;
  readonly isSaving: boolean;
  readonly onSave: (payload: unknown) => Promise<boolean>;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}

export function MosqueProfileStep2Affiliation({
  profile,
  references,
  isSaving,
  onSave,
  onPrev,
  onNext,
}: MosqueProfileStep2AffiliationProps) {
  const [keNuanIdentity, setKeNuanIdentity] = useState(profile.keNuanIdentity ?? "");
  const [strukturNu, setStrukturNu] = useState<string[]>([...profile.strukturNu]);
  const [amaliahAswaja, setAmaliahAswaja] = useState<string[]>([...profile.amaliahAswaja]);
  const [tradisiKegiatan, setTradisiKegiatan] = useState<string[]>([...profile.tradisiKegiatan]);
  const [fiqhMadzhab, setFiqhMadzhab] = useState(profile.fiqhMadzhab ?? "");
  const [aqidahGuideline, setAqidahGuideline] = useState(profile.aqidahGuideline ?? "");
  const [tasawufReference, setTasawufReference] = useState(profile.tasawufReference ?? "");

  const initialDraftValues = useMemo<Step2DraftValues>(
    () => ({
      keNuanIdentity: profile.keNuanIdentity ?? "",
      strukturNu: [...profile.strukturNu],
      amaliahAswaja: [...profile.amaliahAswaja],
      tradisiKegiatan: [...profile.tradisiKegiatan],
      fiqhMadzhab: profile.fiqhMadzhab ?? "",
      aqidahGuideline: profile.aqidahGuideline ?? "",
      tasawufReference: profile.tasawufReference ?? "",
    }),
    [profile],
  );

  const draftValues = useMemo<Step2DraftValues>(
    () => ({
      keNuanIdentity,
      strukturNu,
      amaliahAswaja,
      tradisiKegiatan,
      fiqhMadzhab,
      aqidahGuideline,
      tasawufReference,
    }),
    [
      keNuanIdentity,
      strukturNu,
      amaliahAswaja,
      tradisiKegiatan,
      fiqhMadzhab,
      aqidahGuideline,
      tasawufReference,
    ],
  );

  const handleRestoreDraft = useCallback((restored: Step2DraftValues) => {
    setKeNuanIdentity(restored.keNuanIdentity);
    setStrukturNu(restored.strukturNu);
    setAmaliahAswaja(restored.amaliahAswaja);
    setTradisiKegiatan(restored.tradisiKegiatan);
    setFiqhMadzhab(restored.fiqhMadzhab);
    setAqidahGuideline(restored.aqidahGuideline);
    setTasawufReference(restored.tasawufReference);
  }, []);

  const draft = useFormDraft({
    formKey: "mosque-profile-step-2",
    mosqueId: profile.id,
    version: profile.version,
    values: draftValues,
    initialValues: initialDraftValues,
    onRestore: handleRestoreDraft,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await onSave({
      step: 2,
      keNuanIdentity,
      strukturNu,
      amaliahAswaja,
      tradisiKegiatan,
      fiqhMadzhab: fiqhMadzhab || null,
      aqidahGuideline: aqidahGuideline || null,
      tasawufReference: tasawufReference || null,
    });
    if (saved) {
      await draft.clearDraft();
    }
  };

  return (
    <Card title="Bagian 2: Nilai Aswaja & Afiliasi">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <DraftStatusBar
          status={draft.status}
          lastSavedAt={draft.lastSavedAt}
          isOffline={draft.isOffline}
          pendingDraft={draft.pendingDraft}
          onRestore={draft.restoreDraft}
          onDiscard={draft.discardDraft}
        />
        <SelectField
          label="1. Identitas dan Karakteristik Masjid/Mushollah"
          required
          placeholder="Pilih identitas dan karakteristik"
          value={keNuanIdentity}
          onChange={(e) => setKeNuanIdentity(e.target.value)}
          options={references.keNuanIdentity.map((v) => ({ value: v, label: v }))}
        />

        <div>
          <p className="mb-2 text-sm font-medium text-[#172b24]">
            Keikutsertaan dalam Kepengurusan NU
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
            {references.strukturNu.map((item) => (
              <div
                key={item}
                className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
              >
                <Checkbox
                  label={item}
                  checked={strukturNu.includes(item)}
                  onChange={() => setStrukturNu((prev) => toggleArrayItem(prev, item))}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-0.5 text-sm font-medium text-[#172b24]">
            3. Amaliah ibadah Ahlussunnah wal Jamaah <span className="text-[#b91c1c]">*</span>
          </p>
          <p className="mb-2 text-xs text-[#64748b]">
            Pilih semua yang sesuai. Tidak menanyakan frekuensi pelaksanaan.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
            {references.amaliahAswaja.map((item) => (
              <div
                key={item}
                className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
              >
                <Checkbox
                  label={item}
                  checked={amaliahAswaja.includes(item)}
                  onChange={() => setAmaliahAswaja((prev) => toggleArrayItem(prev, item))}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-0.5 text-sm font-medium text-[#172b24]">4. Tradisi dan Kegiatan</p>
          <p className="mb-2 text-xs text-[#64748b]">
            Pilih semua tradisi atau kegiatan yang ada di masjid.
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {references.tradisiKegiatan.map((item) => (
              <div
                key={item}
                className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
              >
                <Checkbox
                  label={item}
                  checked={tradisiKegiatan.includes(item)}
                  onChange={() => setTradisiKegiatan((prev) => toggleArrayItem(prev, item))}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SelectField
            label="Mazhab Fikih"
            placeholder="Pilih mazhab"
            value={fiqhMadzhab}
            onChange={(e) => setFiqhMadzhab(e.target.value)}
            options={references.fiqhMadzhab.map((v) => ({ value: v, label: v }))}
          />
          <SelectField
            label="Pedoman Aqodah"
            placeholder="Pilih pedoman aqodah"
            value={aqidahGuideline}
            onChange={(e) => setAqidahGuideline(e.target.value)}
            options={references.aqidahGuideline.map((v) => ({ value: v, label: v }))}
          />
          <SelectField
            label="Rujukan Tasawuf"
            placeholder="Pilih rujukan tasawuf"
            value={tasawufReference}
            onChange={(e) => setTasawufReference(e.target.value)}
            options={references.tasawufReference.map((v) => ({ value: v, label: v }))}
          />
        </div>

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          <Button
            variant="outline"
            onClick={onPrev}
            leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
          >
            Sebelumnya
          </Button>
          <div className="flex gap-2">
            <Button
              type="submit"
              loading={isSaving}
              leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
            >
              Simpan Draf Tahap 2
            </Button>
            <Button
              variant="outline"
              onClick={onNext}
              leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              Selanjutnya
            </Button>
          </div>
        </div>
      </form>
    </Card>
  );
}
