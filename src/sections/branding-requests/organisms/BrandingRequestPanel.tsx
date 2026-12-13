"use client";

import { type FormEvent, useState } from "react";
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

interface BrandingRequestPanelProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly initialRequests: readonly BrandingRequestDTO[];
}

export function BrandingRequestPanel({
  mosqueId,
  mosqueName,
  ltmnuCode,
  initialRequests,
}: BrandingRequestPanelProps) {
  const brandingApi = useBrandingRequestsApi();
  const [requests, setRequests] =
    useState<readonly BrandingRequestDTO[]>(initialRequests);
  const [selectedType, setSelectedType] =
    useState<DomainBrandingRequestType>("QR_CODE_LTMNU");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<BrandingRequestFeedback | null>(
    null,
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    setFeedback(null);

    try {
      const result = await brandingApi.submitRequest({
        mosqueId,
        type: selectedType,
        notes: notes || null,
      });

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengirim pengajuan.",
        });
        return;
      }

      const created = result.data;
      setRequests((prev) => [created, ...prev]);
      setNotes("");
      setFeedback({
        ok: true,
        text: "Permohonan identitas LTMNU berhasil diajukan.",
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
      <BrandingRequestBanner mosqueName={mosqueName} ltmnuCode={ltmnuCode} />

      <BrandingRequestForm
        mosqueName={mosqueName}
        selectedType={selectedType}
        onSelectType={setSelectedType}
        isSubmitting={isSubmitting}
        feedback={feedback}
        onSubmit={handleSubmit}
      />

      <BrandingRequestHistoryList requests={requests} />
    </div>
  );
}