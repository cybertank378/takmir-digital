"use client";

import { useState } from "react";
import type {
  AdminMosqueSummaryDTO,
  PaginatedRegistrationsDTO,
} from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import {
  type VerificationMode,
  VerificationsHeader,
} from "@/sections/verifications/molecules/VerificationsHeader";
import { AdminMosqueVerificationWorkspace } from "@/sections/verifications/organisms/AdminMosqueVerificationWorkspace";
import { RegistrationVerificationWorkspace } from "@/sections/verifications/organisms/RegistrationVerificationWorkspace";

interface VerificationsWorkspaceProps {
  readonly initialData: PaginatedRegistrationsDTO;
  readonly initialMosques: readonly AdminMosqueSummaryDTO[];
  readonly userRole: DomainUserRole;
  readonly assignedDistrictName?: string | null;
  readonly initialMode?: VerificationMode;
  readonly scopeError?: string | null;
}

export function VerificationsWorkspace({
  initialData,
  initialMosques,
  userRole,
  assignedDistrictName,
  initialMode = "mosques",
  scopeError,
}: VerificationsWorkspaceProps) {
  const [activeMode, setActiveMode] = useState<VerificationMode>(initialMode);

  return (
    <div className="space-y-6">
      <VerificationsHeader
        activeMode={activeMode}
        mosquesCount={initialMosques.length}
        waitingAccountsCount={initialData.stats.waiting}
        assignedDistrictName={assignedDistrictName}
        onModeChange={setActiveMode}
      />

      {scopeError ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900"
        >
          <p className="font-semibold">{scopeError}</p>
          <p className="mt-0.5 text-xs text-amber-800">
            Hubungi Super Admin untuk menetapkan Kecamatan Tanggung Jawab pada akun Anda melalui
            menu Manajemen Pengguna.
          </p>
        </div>
      ) : null}

      {activeMode === "mosques" ? (
        <AdminMosqueVerificationWorkspace initialMosques={initialMosques} userRole={userRole} />
      ) : (
        <RegistrationVerificationWorkspace initialData={initialData} />
      )}
    </div>
  );
}
