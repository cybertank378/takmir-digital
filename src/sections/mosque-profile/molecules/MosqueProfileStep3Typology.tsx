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
import TextField from "@/shared-ui/components/TextField";

interface Step3DraftValues {
  readonly typology: string;
  readonly capacity: string;
  readonly karakteristikLingkungan: string[];
  readonly fungsiUtama: string[];
}

interface MosqueProfileStep3TypologyProps {
  readonly profile: MosqueProfileDTO;
  readonly references: ReferenceGroups;
  readonly isSaving: boolean;
  readonly onSave: (payload: unknown) => Promise<boolean>;
  readonly onPrev: () => void;
  readonly onNext: () => void;
}

export function MosqueProfileStep3Typology({
  profile,
  references,
  isSaving,
  onSave,
  onPrev,
  onNext,
}: MosqueProfileStep3TypologyProps) {
  const [typology, setTypology] = useState(profile.typology ?? "");
  const [capacity, setCapacity] = useState(profile.capacity ? String(profile.capacity) : "");
  const [karakteristikLingkungan, setKarakteristikLingkungan] = useState<string[]>([
    ...profile.karakteristikLingkungan,
  ]);
  const [fungsiUtama, setFungsiUtama] = useState<string[]>([...profile.fungsiUtama]);

  const initialDraftValues = useMemo<Step3DraftValues>(
    () => ({
      typology: profile.typology ?? "",
      capacity: profile.capacity ? String(profile.capacity) : "",
      karakteristikLingkungan: [...profile.karakteristikLingkungan],
      fungsiUtama: [...profile.fungsiUtama],
    }),
    [profile],
  );

  const draftValues = useMemo<Step3DraftValues>(
    () => ({
      typology,
      capacity,
      karakteristikLingkungan,
      fungsiUtama,
    }),
    [typology, capacity, karakteristikLingkungan, fungsiUtama],
  );

  const handleRestoreDraft = useCallback((restored: Step3DraftValues) => {
    setTypology(restored.typology);
    setCapacity(restored.capacity);
    setKarakteristikLingkungan(restored.karakteristikLingkungan);
    setFungsiUtama(restored.fungsiUtama);
  }, []);

  const draft = useFormDraft({
    formKey: "mosque-profile-step-3",
    mosqueId: profile.id,
    version: profile.version,
    values: draftValues,
    initialValues: initialDraftValues,
    onRestore: handleRestoreDraft,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await onSave({
      step: 3,
      typology,
      capacity: Number(capacity || "0"),
      karakteristikLingkungan,
      fungsiUtama,
    });
    if (saved) {
      await draft.clearDraft();
    }
  };

  return (
    <Card title="Bagian 3: Tipologi & Karakteristik">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <DraftStatusBar
          status={draft.status}
          lastSavedAt={draft.lastSavedAt}
          isOffline={draft.isOffline}
          pendingDraft={draft.pendingDraft}
          onRestore={draft.restoreDraft}
          onDiscard={draft.discardDraft}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <SelectField
            label="Tipologi Masjid"
            required
            placeholder="Pilih tipologi masjid"
            value={typology}
            onChange={(e) => setTypology(e.target.value)}
            options={references.typology.map((v) => ({ value: v, label: v }))}
          />
          <TextField
            label="Kapasitas Jamaah (Orang)"
            type="number"
            required
            min={1}
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-[#172b24]">
            Karakteristik Lingkungan <span className="text-[#b91c1c]">*</span>
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {references.karakteristikLingkungan.map((item) => (
              <div
                key={item}
                className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
              >
                <Checkbox
                  label={item}
                  checked={karakteristikLingkungan.includes(item)}
                  onChange={() => setKarakteristikLingkungan((prev) => toggleArrayItem(prev, item))}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-[#172b24]">Fungsi Utama Masjid</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {references.fungsiUtama.map((item) => (
              <div
                key={item}
                className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
              >
                <Checkbox
                  label={item}
                  checked={fungsiUtama.includes(item)}
                  onChange={() => setFungsiUtama((prev) => toggleArrayItem(prev, item))}
                />
              </div>
            ))}
          </div>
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
              Simpan Draf Tahap 3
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
