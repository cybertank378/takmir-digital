import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import { GetPublicDocumentUseCase } from "@/modules/portal/application/usecases/GetPublicDocumentUseCase";
import { GetPublicMosqueProfileUseCase } from "@/modules/portal/application/usecases/GetPublicMosqueProfileUseCase";
import { GetPublicRegionsUseCase } from "@/modules/portal/application/usecases/GetPublicRegionsUseCase";
import { PublicMosqueProfileController } from "@/modules/portal/infrastructure/http/PublicMosqueProfileController";
import { PublicPortalController } from "@/modules/portal/infrastructure/http/PublicPortalController";
import { PrismaPublicMosqueProfileRepository } from "@/modules/portal/infrastructure/repo/PrismaPublicMosqueProfileRepository";
import { PrismaPublicPortalQueryAdapter } from "@/modules/portal/infrastructure/repo/PrismaPublicPortalQueryAdapter";

export function createPublicPortalController(): PublicPortalController {
  const adapter = new PrismaPublicPortalQueryAdapter();
  const getDashboard = new GetPublicDashboardUseCase(adapter);
  const getDirectory = new GetPublicDirectoryUseCase(adapter);
  const getRegions = new GetPublicRegionsUseCase(adapter);
  return new PublicPortalController(getDashboard, getDirectory, getRegions);
}

export function createPublicMosqueProfileController(): PublicMosqueProfileController {
  const repository = new PrismaPublicMosqueProfileRepository();
  const getProfile = new GetPublicMosqueProfileUseCase(repository);
  const getDocument = new GetPublicDocumentUseCase(repository);
  const fileStorage = createFileStorageService();
  return new PublicMosqueProfileController(getProfile, getDocument, fileStorage);
}
