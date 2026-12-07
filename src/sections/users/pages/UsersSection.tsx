import type { AccountDashboardStats, PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import { UsersManagementView } from "@/sections/users/organisms/UsersManagementView";

interface UsersSectionProps {
  readonly initialStats: AccountDashboardStats;
  readonly initialUsers: readonly PublicUserDTO[];
}

export function UsersSection({ initialStats, initialUsers }: UsersSectionProps) {
  return <UsersManagementView initialStats={initialStats} initialUsers={initialUsers} />;
}
