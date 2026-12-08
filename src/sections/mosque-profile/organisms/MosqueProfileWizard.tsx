"use client";

import { useState } from "react";
import type {
  DomainDocumentCategory,
  MosqueDocumentDTO,
  MosqueProfileDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { MosqueProfileHeroView } from "@/sections/mosque-profile/molecules/MosqueProfileHeroView";
import { MosqueProfileStep1Identity } from "@/sections/mosque-profile/molecules/MosqueProfileStep1Identity";
import { MosqueProfileStep2Affiliation } from "@/sections/mosque-profile/molecules/MosqueProfileStep2Affiliation";
import { MosqueProfileStep3Typology } from "@/sections/mosque-profile/molecules/MosqueProfileStep3Typology";
import { MosqueProfileStep4Documentation } from "@/sections/mosque-profile/molecules/MosqueProfileStep4Documentation";
import { MosqueProfileStep5SocialMedia } from "@/sections/mosque-profile/molecules/MosqueProfileStep5SocialMedia";
import type {
  DistrictOption,
  ReferenceGroups,
  WizardStep,
} from "@/sections/mosque-profile/types";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";

export type { ReferenceGroups };

interface MosqueProfileWizardProps {
  readonly initialProfile: MosqueProfileDTO;
  readonly districts: readonly DistrictOption[];
  readonly references: ReferenceGroups;
}

const WIZARD_TABS: readonly { readonly step: WizardStep; readonly label: string }[] = [
  { step: 1, label: "1. Identitas & Registrasi" },
  { step: 2, label: "2. Afiliasi & Ke-NU-an" },
  { step: 3, label: "3. Tipologi & Karakteristik" },
  { step: 4, label: "4. Dokumentasi" },
  { step: 5, label: "5. Media Sosial" },
];

export function MosqueProfileWizard({
  initialProfile,
  districts,
  references,
}: MosqueProfileWizardProps) {
  const mosquesApi = useMosquesApi();
  const [activeStep, setActiveStep] = useState<WizardStep>(1);
  const [profile, setProfile] = useState<MosqueProfileDTO>(initialProfile);
  const [documents, setDocuments] = useState<readonly MosqueDocumentDTO[]>(
    initialProfile.documents,
  );
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  const saveStep = async (stepNumber: 1 | 2 | 3 | 5, payloadBody: unknown) => {
    setIsSaving(true);
    setFeedback(null);

    try {
      const result = await mosquesApi.saveProfileStep(profile.id, payloadBody);

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? `Gagal menyimpan Tahap ${stepNumber}.`,
        });
        return false;
      }

      setProfile(result.data);
      setFeedback({
        ok: true,
        text: `Draf Tahap ${stepNumber} berhasil disimpan (Versi ${result.data.version}).`,
      });
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const handleFileUpload = async (
    category: DomainDocumentCategory,
    file: File,
    onProgress: (percent: number) => void,
  ) => {
    setFeedback(null);

    let currentProgress = 10;
    onProgress(currentProgress);
    const progressTimer = setInterval(() => {
      currentProgress = Math.min(currentProgress + 15, 90);
      onProgress(currentProgress);
    }, 200);

    try {
      const result = await mosquesApi.uploadDocument(profile.id, category, file);

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengunggah dokumen.",
        });
        return;
      }

      onProgress(100);
      const uploaded = result.data;

      setDocuments((prev) => [uploaded, ...prev.filter((d) => d.category !== category)]);
      setFeedback({
        ok: true,
        text: `File "${uploaded.fileName}" berhasil diunggah dan menggantikan berkas sebelumnya.`,
      });
    } finally {
      clearInterval(progressTimer);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card
        title={`Profil Masjid: ${profile.name}`}
        subtitle={`Kode LTMNU: ${profile.ltmnuCode} • Versi ${profile.version}`}
        headerAction={<Badge variant="info">{profile.verificationStatus}</Badge>}
      >
        <MosqueProfileHeroView
          completionPercentage={profile.completionPercentage}
          version={profile.version}
        />
      </Card>

      {/* Tab Navigasi 5 Tahap */}
      <nav
        aria-label="Tahapan Profil Masjid"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
      >
        {WIZARD_TABS.map((tab) => {
          const isActive = tab.step === activeStep;
          return (
            <Button
              key={tab.step}
              type="button"
              size="sm"
              variant={isActive ? "filled" : "outline"}
              color={isActive ? "primary" : "secondary"}
              onClick={() => setActiveStep(tab.step)}
              className="justify-start"
            >
              {tab.label}
            </Button>
          );
        })}
      </nav>

      {feedback ? (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
            }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {activeStep === 1 ? (
        <MosqueProfileStep1Identity
          profile={profile}
          districts={districts}
          references={references}
          isSaving={isSaving}
          onSave={(payload) => saveStep(1, payload)}
          onNext={() => setActiveStep(2)}
        />
      ) : null}

      {activeStep === 2 ? (
        <MosqueProfileStep2Affiliation
          profile={profile}
          references={references}
          isSaving={isSaving}
          onSave={(payload) => saveStep(2, payload)}
          onPrev={() => setActiveStep(1)}
          onNext={() => setActiveStep(3)}
        />
      ) : null}

      {activeStep === 3 ? (
        <MosqueProfileStep3Typology
          profile={profile}
          references={references}
          isSaving={isSaving}
          onSave={(payload) => saveStep(3, payload)}
          onPrev={() => setActiveStep(2)}
          onNext={() => setActiveStep(4)}
        />
      ) : null}

      {activeStep === 4 ? (
        <MosqueProfileStep4Documentation
          documents={documents}
          onUpload={handleFileUpload}
          onPrev={() => setActiveStep(3)}
          onNext={() => setActiveStep(5)}
        />
      ) : null}

      {activeStep === 5 ? (
        <MosqueProfileStep5SocialMedia
          profile={profile}
          isSaving={isSaving}
          onSave={(payload) => saveStep(5, payload)}
          onPrev={() => setActiveStep(4)}
        />
      ) : null}
    </div>
  );
}