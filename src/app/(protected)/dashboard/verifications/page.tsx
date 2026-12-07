import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { VerificationsSection } from "@/sections/verifications/pages/VerificationsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

const VERIFICATION_ORDER: Readonly<Record<string, number>> = {
  DIAJUKAN: 0,
  DALAM_PEMERIKSAAN: 1,
  PERLU_REVISI: 2,
  DIREKOMENDASIKAN: 3,
  TERVERIFIKASI: 4,
};

export default async function VerificationsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.ADMIN_LTMNU && actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const repo = new PrismaMosqueVerificationRepository();
  const listMosquesUseCase = new ListMosquesAdminUseCase(repo);

  const [initialData, mosquesResult] = await Promise.all([
    repo.listRegistrationsPaginated({ page: 1, pageSize: 10 }),
    listMosquesUseCase.execute(actor, {}),
  ]);

  const sortedMosques = mosquesResult.ok
    ? [...mosquesResult.value].sort(
        (a, b) =>
          (VERIFICATION_ORDER[a.verificationStatus] ?? 99) -
          (VERIFICATION_ORDER[b.verificationStatus] ?? 99),
      )
    : [];

  return <VerificationsSection initialData={initialData} initialMosques={sortedMosques} />;
}
