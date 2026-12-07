import { InitializeDefaultFacilitiesUseCase } from "@/modules/facilities/application/usecases/InitializeDefaultFacilitiesUseCase";
import { ListFacilitiesUseCase } from "@/modules/facilities/application/usecases/ListFacilitiesUseCase";
import { SoftDeleteFacilityUseCase } from "@/modules/facilities/application/usecases/SoftDeleteFacilityUseCase";
import { UpsertFacilityUseCase } from "@/modules/facilities/application/usecases/UpsertFacilityUseCase";
import { FacilitiesController } from "@/modules/facilities/infrastructure/http/FacilitiesController";
import { PrismaFacilityRepository } from "@/modules/facilities/infrastructure/repo/PrismaFacilityRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createFacilitiesController(): FacilitiesController {
  const repo = new PrismaFacilityRepository();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new FacilitiesController(
    new InitializeDefaultFacilitiesUseCase(repo, auditLogger),
    new ListFacilitiesUseCase(repo),
    new UpsertFacilityUseCase(repo, auditLogger),
    new SoftDeleteFacilityUseCase(repo, auditLogger),
  );
}
