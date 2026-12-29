"use client";

import { type SubmitEvent, useCallback, useMemo, useState } from "react";
import { useFormDraft } from "@/hooks/useFormDraft";
import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { getBrandingRequestPackage } from "@/modules/branding-requests/domain/constants/brandingRequestCatalog";
import type {
  BrandingRequestDTO,
  DomainBrandingRequestType,
} from "@/modules/branding-requests/domain/types/BrandingRequestTypes";
import { useBrandingRequestsApi } from "@/modules/branding-requests/presentation/hooks/useBrandingRequestsApi";
import { BrandingRequestBanner } from "@/sections/branding-requests/molecules/BrandingRequestBanner";
import {
  type BrandingRequestFeedback,
  BrandingRequestForm,
} from "@/sections/branding-requests/molecules/BrandingRequestForm";
import { BrandingRequestHistoryList } from "@/sections/branding-requests/molecules/BrandingRequestHistoryList";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";
import { DraftStatusBar } from "@/shared-ui/components/DraftStatusBar";

interface BrandingDraftValues {
  readonly selectedType: DomainBrandingRequestType;
}

export interface BrandingRequestPanelProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly canPrintQr?: boolean;
  readonly verificationStatus?: string;
  readonly publicationStatus?: string;
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function BrandingRequestPanel({
  mosqueId,
  mosqueName,
  ltmnuCode,
  canPrintQr = false,
  verificationStatus,
  publicationStatus,
  initialRequests,
}: BrandingRequestPanelProps) {
  const brandingApi = useBrandingRequestsApi();
  const isVerified = verificationStatus
    ? verificationStatus === VerificationStatus.TERVERIFIKASI
    : true;
  const isAlreadyPublished = publicationStatus === PublicationStatus.DISETUJUI;

  const defaultType: DomainBrandingRequestType = isAlreadyPublished
    ? "QR_CODE_LTMNU"
    : "PUBLIKASI_PORTAL";
  const [requests, setRequests] = useState<readonly BrandingRequestDTO[]>(initialRequests);
  const [selectedType, setSelectedType] = useState<DomainBrandingRequestType>(defaultType);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BrandingRequestFeedback | null>(null);

  const initialBrandingDraft = useMemo<BrandingDraftValues>(
    () => ({ selectedType: defaultType }),
    [defaultType],
  );
  const currentBrandingDraft = useMemo<BrandingDraftValues>(
    () => ({ selectedType }),
    [selectedType],
  );
  const handleRestoreBrandingDraft = useCallback((restored: BrandingDraftValues) => {
    setSelectedType(restored.selectedType);
  }, []);

  const brandingDraft = useFormDraft({
    formKey: "branding-request",
    mosqueId,
    values: currentBrandingDraft,
    initialValues: initialBrandingDraft,
    onRestore: handleRestoreBrandingDraft,
  });

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await brandingApi.submitRequest({
        mosqueId,
        type: selectedType,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengirim pengajuan.",
        });
        return;
      }

      const created = result.data;
      const pkg = getBrandingRequestPackage(created.type);
      await brandingDraft.clearDraft();
      setRequests((prev) => [created, ...prev]);
      setFeedback({
        ok: true,
        text: `Permohonan "${pkg.shortLabel}" berhasil diajukan ke Admin LTMNU. Pantau perkembangan status melalui WhatsApp & Lonceng Notifikasi.`,
      });
      notifyNotificationsChanged();
    } catch {
      setFeedback({
        ok: false,
        text: "Terjadi kesalahan jaringan saat mengirim pengajuan.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <BrandingRequestBanner
        mosqueId={mosqueId}
        mosqueName={mosqueName}
        ltmnuCode={ltmnuCode}
        canPrintQr={canPrintQr}
      />

      <DraftStatusBar
        status={brandingDraft.status}
        lastSavedAt={brandingDraft.lastSavedAt}
        isOffline={brandingDraft.isOffline}
        pendingDraft={brandingDraft.pendingDraft}
        onRestore={brandingDraft.restoreDraft}
        onDiscard={brandingDraft.discardDraft}
      />

      <BrandingRequestForm
        mosqueName={mosqueName}
        selectedType={selectedType}
        onSelectType={setSelectedType}
        isVerified={isVerified}
        isAlreadyPublished={isAlreadyPublished}
        isSubmitting={isSubmitting}
        feedback={feedback}
        onSubmit={handleSubmit}
      />

      <BrandingRequestHistoryList requests={requests} />
    </div>
  );
}
