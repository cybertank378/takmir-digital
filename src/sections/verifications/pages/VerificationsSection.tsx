"use client";

import { useState } from "react";
import type {
  AdminMosqueSummaryDTO,
  PaginatedRegistrationsDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import {
  type VerificationMode,
  VerificationsHeader,
} from "@/sections/verifications/molecules/VerificationsHeader";
import { AdminMosqueVerificationWorkspace } from "@/sections/verifications/organisms/AdminMosqueVerificationWorkspace";
import { RegistrationVerificationWorkspace } from "@/sections/verifications/organisms/RegistrationVerificationWorkspace";

interface VerificationsSectionProps {
  readonly initialData: PaginatedRegistrationsDTO;
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
}

export function VerificationsSection({ initialData, initialMosques }: VerificationsSectionProps) {
  const [activeMode, setActiveMode] = useState<VerificationMode>("mosques");

  return (
    <div className="space-y-6">
      <VerificationsHeader
        activeMode={activeMode}
        mosquesCount={initialMosques.length}
        waitingAccountsCount={initialData.stats.waiting}
        onModeChange={setActiveMode}
      />

      {activeMode === "mosques" ? (
        <AdminMosqueVerificationWorkspace initialMosques={initialMosques} />
      ) : (
        <RegistrationVerificationWorkspace initialData={initialData} />
      )}
    </div>
  );
}