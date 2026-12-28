import { ListMosquesAdminUseCase } from "@/modules/mosques/application/usecases/ListMosquesAdminUseCase";
import type { AdminMosqueSummaryDTO } from "@/modules/mosques/domain/interfaces/MosqueVerificationRepositoryPort";
import { PrismaMosqueVerificationRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueVerificationRepository";
import type { getAuthenticatedActor } from "@/security/AuthContext";
import { resolveAdminDistrictScope } from "@/security/Permissions";

type AuthenticatedActor = NonNullable<Awaited<ReturnType<typeof getAuthenticatedActor>>>;

const VERIFICATION_ORDER: Readonly<Record<string, number>> = {
  DIAJUKAN: 0,
  DALAM_PEMERIKSAAN: 1,
  PERLU_REVISI: 2,
  DIREKOMENDASIKAN: 3,
  TERVERIFIKASI: 4,
};

function sortByVerificationPriority(
  mosques: readonly AdminMosqueSummaryDTO[],
): AdminMosqueSummaryDTO[] {
  return [...mosques].sort(
    (a, b) =>
      (VERIFICATION_ORDER[a.verificationStatus] ?? 99) -
      (VERIFICATION_ORDER[b.verificationStatus] ?? 99),
  );
}

export async function loadVerificationsPageData(actor: AuthenticatedActor) {
  const scopeCheck = resolveAdminDistrictScope(actor, "melihat data verifikasi");
  if (!scopeCheck.ok) {
    return {
      initialData: {
        items: [],
        total: 0,
        page: 1,
        pageSize: 10,
        totalPages: 1,
        stats: { total: 0, waiting: 0, active: 0, rejected: 0 },
      },
      initialMosques: [],
      scopeError: scopeCheck.error.message,
    };
  }

  const repo = new PrismaMosqueVerificationRepository();
  const listMosquesUseCase = new ListMosquesAdminUseCase(repo);

  const [initialData, mosquesResult] = await Promise.all([
    repo.listRegistrationsPaginated({ page: 1, pageSize: 10, districtCode: scopeCheck.value }),
    listMosquesUseCase.execute(actor, {}),
  ]);

  const initialMosques = mosquesResult.ok ? sortByVerificationPriority(mosquesResult.value) : [];

  return {
    initialData,
    initialMosques,
    scopeError: null,
  };
}
