"use client";

import { ArrowLeft, Save } from "lucide-react";
import { type SubmitEvent, useCallback, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";
import TextField from "@/shared-ui/components/TextField";

interface Step5DraftValues {
  readonly website: string;
  readonly youtube: string;
  readonly facebook: string;
  readonly instagram: string;
  readonly xHandle: string;
  readonly threads: string;
  readonly tiktok: string;
}

interface MosqueProfileStep5SocialMediaProps {
  readonly profile: MosqueProfileDTO;
  readonly isSaving: boolean;
  readonly onSave: (payload: unknown) => Promise<boolean>;
  readonly onPrev: () => void;
}

export function MosqueProfileStep5SocialMedia({
  profile,
  isSaving,
  onSave,
  onPrev,
}: MosqueProfileStep5SocialMediaProps) {
  const getSocial = (platform: string) =>
    profile.socialMedia.find((s) => s.platform === platform)?.handleOrUrl ?? "";

  const [website, setWebsite] = useState(getSocial("WEBSITE"));
  const [youtube, setYoutube] = useState(getSocial("YOUTUBE"));
  const [facebook, setFacebook] = useState(getSocial("FACEBOOK"));
  const [instagram, setInstagram] = useState(getSocial("INSTAGRAM"));
  const [xHandle, setXHandle] = useState(getSocial("X"));
  const [threads, setThreads] = useState(getSocial("THREADS"));
  const [tiktok, setTiktok] = useState(getSocial("TIKTOK"));

  const initialDraftValues = useMemo<Step5DraftValues>(() => {
    const getSocialFromProfile = (platform: string) =>
      profile.socialMedia.find((s) => s.platform === platform)?.handleOrUrl ?? "";
    return {
      website: getSocialFromProfile("WEBSITE"),
      youtube: getSocialFromProfile("YOUTUBE"),
      facebook: getSocialFromProfile("FACEBOOK"),
      instagram: getSocialFromProfile("INSTAGRAM"),
      xHandle: getSocialFromProfile("X"),
      threads: getSocialFromProfile("THREADS"),
      tiktok: getSocialFromProfile("TIKTOK"),
    };
  }, [profile]);

  const draftValues = useMemo<Step5DraftValues>(
    () => ({
      website,
      youtube,
      facebook,
      instagram,
      xHandle,
      threads,
      tiktok,
    }),
    [website, youtube, facebook, instagram, xHandle, threads, tiktok],
  );

  const handleRestoreDraft = useCallback((restored: Step5DraftValues) => {
    setWebsite(restored.website);
    setYoutube(restored.youtube);
    setFacebook(restored.facebook);
    setInstagram(restored.instagram);
    setXHandle(restored.xHandle);
    setThreads(restored.threads);
    setTiktok(restored.tiktok);
  }, []);

  const draft = useFormDraft({
    formKey: "mosque-profile-step-5",
    mosqueId: profile.id,
    version: profile.version,
    values: draftValues,
    initialValues: initialDraftValues,
    onRestore: handleRestoreDraft,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const saved = await onSave({
      step: 5,
      socialMedia: [
        { platform: "WEBSITE", handleOrUrl: website },
        { platform: "YOUTUBE", handleOrUrl: youtube },
        { platform: "FACEBOOK", handleOrUrl: facebook },
        { platform: "INSTAGRAM", handleOrUrl: instagram },
        { platform: "X", handleOrUrl: xHandle },
        { platform: "THREADS", handleOrUrl: threads },
        { platform: "TIKTOK", handleOrUrl: tiktok },
      ],
    });
    if (saved) {
      await draft.clearDraft();
    }
  };

  return (
    <Card title="Bagian 5: Media Sosial Resmi Masjid">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <DraftStatusBar
          status={draft.status}
          lastSavedAt={draft.lastSavedAt}
          isOffline={draft.isOffline}
          pendingDraft={draft.pendingDraft}
          onRestore={draft.restoreDraft}
          onDiscard={draft.discardDraft}
        />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <TextField
            label="Website Resmi"
            placeholder="https://masjid.or.id"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
          <TextField
            label="YouTube"
            placeholder="@namamasjid"
            value={youtube}
            onChange={(e) => setYoutube(e.target.value)}
          />
          <TextField
            label="Facebook"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
          />
          <TextField
            label="Instagram"
            placeholder="@namamasjid"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
          />
          <TextField
            label="X (Twitter)"
            value={xHandle}
            onChange={(e) => setXHandle(e.target.value)}
          />
          <TextField label="Threads" value={threads} onChange={(e) => setThreads(e.target.value)} />
          <TextField label="TikTok" value={tiktok} onChange={(e) => setTiktok(e.target.value)} />
        </div>

        <div className="flex flex-wrap justify-between gap-2 pt-2">
          <Button
            variant="outline"
            onClick={onPrev}
            leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
          >
            Sebelumnya
          </Button>
          <Button
            type="submit"
            loading={isSaving}
            leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
          >
            Simpan Draf Tahap 5
          </Button>
        </div>
      </form>
    </Card>
  );
}
