import { AddTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/AddTakmirNuAmanahUseCase";
import { DeleteTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/DeleteTakmirNuAmanahUseCase";
import { ListTakmirNuAmanahUseCase } from "@/modules/takmirs/application/usecases/ListTakmirNuAmanahUseCase";
import { ListTakmirsUseCase } from "@/modules/takmirs/application/usecases/ListTakmirsUseCase";
import { SoftDeleteTakmirUseCase } from "@/modules/takmirs/application/usecases/SoftDeleteTakmirUseCase";
import { ToggleTakmirStatusUseCase } from "@/modules/takmirs/application/usecases/ToggleTakmirStatusUseCase";
import { UpsertTakmirUseCase } from "@/modules/takmirs/application/usecases/UpsertTakmirUseCase";
import { TakmirsController } from "@/modules/takmirs/infrastructure/http/TakmirsController";
import { PrismaTakmirRepository } from "@/modules/takmirs/infrastructure/repo/PrismaTakmirRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createTakmirsController(): TakmirsController {
  const repo = new PrismaTakmirRepository();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new TakmirsController(
    new ListTakmirsUseCase(repo),
    new UpsertTakmirUseCase(repo, auditLogger),
    new ToggleTakmirStatusUseCase(repo, auditLogger),
    new SoftDeleteTakmirUseCase(repo, auditLogger),
    new ListTakmirNuAmanahUseCase(repo),
    new AddTakmirNuAmanahUseCase(repo, auditLogger),
    new DeleteTakmirNuAmanahUseCase(repo, auditLogger),
  );
}
