import { MasterDataService } from "@/modules/master-data/application/services/MasterDataService";
import { CreateMasterDataUseCase } from "@/modules/master-data/application/usecases/CreateMasterDataUseCase";
import { DeleteMasterDataUseCase } from "@/modules/master-data/application/usecases/DeleteMasterDataUseCase";
import { GetMasterDataByIdUseCase } from "@/modules/master-data/application/usecases/GetMasterDataByIdUseCase";
import { ListMasterDataUseCase } from "@/modules/master-data/application/usecases/ListMasterDataUseCase";
import { UpdateMasterDataUseCase } from "@/modules/master-data/application/usecases/UpdateMasterDataUseCase";
import { MasterDataController } from "@/modules/master-data/infrastructure/http/MasterDataController";
import { PrismaMasterDataRepository } from "@/modules/master-data/infrastructure/repo/PrismaMasterDataRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createMasterDataController(): MasterDataController {
  const repo = new PrismaMasterDataRepository();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());
  const service = new MasterDataService(
    new ListMasterDataUseCase(repo),
    new GetMasterDataByIdUseCase(repo),
    new CreateMasterDataUseCase(repo, auditLogger),
    new UpdateMasterDataUseCase(repo, auditLogger),
    new DeleteMasterDataUseCase(repo, auditLogger),
  );

  return new MasterDataController(service);
}
