import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";
import { UsersSection } from "@/sections/users/pages/UsersSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

export default async function DashboardUsersPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  if (actor.role !== UserRole.SUPER_ADMIN) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        Akses ditolak. Halaman Manajemen Akun hanya tersedia untuk Super Admin.
      </div>
    );
  }

  const useCase = new GetAccountDashboardUseCase(new PrismaUserRepository());
  const result = await useCase.execute(actor, {});

  if (!result.ok) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        {result.error.message}
      </div>
    );
  }

  return <UsersSection initialStats={result.value.stats} initialUsers={result.value.users} />;
}
