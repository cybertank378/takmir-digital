import { redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { ApprovalsSection } from "@/sections/approvals/pages/ApprovalsSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

const STATUS_ORDER: Readonly<Record<string, number>> = {
  DIREKOMENDASIKAN: 0,
  DALAM_PEMERIKSAAN: 1,
  DIAJUKAN: 2,
  PERLU_REVISI: 3,
  TERVERIFIKASI: 4,
};

export default async function SuperAdminApprovalsPage() {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const repo = new PrismaMosqueVerificationRepository();
  const useCase = new ListMosquesAdminUseCase(repo);
  const result = await useCase.execute(actor, {});

  if (!result.ok) {
    redirect("/dashboard");
  }

  const sortedMosques = [...result.value].sort(
    (a, b) =>
      (STATUS_ORDER[a.verificationStatus] ?? 99) - (STATUS_ORDER[b.verificationStatus] ?? 99),
  );

  return <ApprovalsSection initialMosques={sortedMosques} />;
}
