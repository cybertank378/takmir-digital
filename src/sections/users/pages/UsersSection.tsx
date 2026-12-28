"use client";

import type {
  AccountDashboardStats,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { UsersManagementView } from "@/sections/users/organisms/UsersManagementView";

export interface UsersSectionProps {
  readonly initialStats?: AccountDashboardStats;
  readonly initialUsers?: readonly PublicUserDTO[];
  readonly currentUserId?: string;
  readonly currentUserRole?: DomainUserRole | null;
}

export function UsersSection({
  initialStats,
  initialUsers,
  currentUserId,
  currentUserRole,
}: UsersSectionProps) {
  return (
    <UsersManagementView
      initialStats={initialStats}
      initialUsers={initialUsers}
      currentUserId={currentUserId}
      currentUserRole={currentUserRole}
    />
  );
}
