import type { NextRequest } from "next/server";
import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { createFileStorageService } from "@/core/utils/createFileStorageService";
import { PapanisasiService } from "@/modules/papanisasi/application/services/PapanisasiService";
import { CreatePapanisasiUseCase } from "@/modules/papanisasi/application/usecases/CreatePapanisasiUseCase";
import { GetPapanisasiByIdUseCase } from "@/modules/papanisasi/application/usecases/GetPapanisasiByIdUseCase";
import { GetPapanisasiPhotoUseCase } from "@/modules/papanisasi/application/usecases/GetPapanisasiPhotoUseCase";
import { PaginatePapanisasisUseCase } from "@/modules/papanisasi/application/usecases/PaginatePapanisasisUseCase";
import { ReviewPapanisasiUseCase } from "@/modules/papanisasi/application/usecases/ReviewPapanisasiUseCase";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import { PapanisasiController } from "@/modules/papanisasi/infrastructure/http/PapanisasiController";
import { PapanisasiRepository } from "@/modules/papanisasi/infrastructure/repo/PapanisasiRepository";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

async function resolvePapanisasiActor(_request: NextRequest): Promise<PapanisasiActor | null> {
  const actor = await getAuthenticatedActor();
  if (!actor) return null;
  return {
    userId: actor.userId,
    role: actor.role,
    name: actor.name,
    mosqueId: actor.mosqueId,
    districtCode: actor.districtCode ?? null,
  };
}

export function createPapanisasiService(): PapanisasiService {
  const repository = new PapanisasiRepository();
  const fileStorage = createFileStorageService();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());
  const workflowNotifier = createAutonomousWorkflowNotifier();

  return new PapanisasiService(
    new CreatePapanisasiUseCase(repository, fileStorage, auditLogger, workflowNotifier),
    new PaginatePapanisasisUseCase(repository),
    new GetPapanisasiByIdUseCase(repository),
    new ReviewPapanisasiUseCase(repository, auditLogger, workflowNotifier),
    new GetPapanisasiPhotoUseCase(repository, fileStorage),
  );
}

export function createPapanisasiController(): PapanisasiController {
  return new PapanisasiController(createPapanisasiService(), resolvePapanisasiActor);
}
