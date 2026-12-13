"use client";

import type { UserRole } from "@/libs/enums";
import { PapanisasiWorkspaceView } from "@/sections/papanisasi/organisms/PapanisasiWorkspaceView";

interface PapanisasiSectionProps {
  readonly role: UserRole;
}

export function PapanisasiSection({ role }: PapanisasiSectionProps) {
  return <PapanisasiWorkspaceView role={role} />;
}
