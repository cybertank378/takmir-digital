import { notFound, redirect } from "next/navigation";
import { UserRole } from "@/libs/enums";
import { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import { GetMosqueVersionDiffUseCase } from "@/modules/mosques/application/usecases/GetMosqueVersionDiffUseCase";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import { MosqueDetailSection } from "@/sections/mosques/pages/MosqueDetailSection";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface MosqueDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminMosqueDetailPage({ params }: MosqueDetailPageProps) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }
  if (actor.role !== UserRole.ADMIN_LTMNU && actor.role !== UserRole.SUPER_ADMIN) {
    redirect("/dashboard");
  }

  const { id } = await params;

  const mosqueRepo = new PrismaMosqueRepository();
  const verificationRepo = new PrismaMosqueVerificationRepository();

  const getProfileUseCase = new GetMosqueProfileUseCase(mosqueRepo);
  const getDiffUseCase = new GetMosqueVersionDiffUseCase(verificationRepo);

  const [profileResult, diffResult] = await Promise.all([
    getProfileUseCase.execute(actor, id),
    getDiffUseCase.execute(actor, id),
  ]);

  if (!profileResult.ok) {
    notFound();
  }

  const history = diffResult.ok ? diffResult.value : [];

  return (
    <MosqueDetailSection mosque={profileResult.value} history={history} actorRole={actor.role} />
  );
}
