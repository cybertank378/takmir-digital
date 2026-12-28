import { Argon2PasswordHasher } from "@/modules/auth/infrastructure/crypto/Argon2PasswordHasher";
import { AdminCreateAccountUseCase } from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import { AdminUpdateAccountUseCase } from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import { DeleteUserUseCase } from "@/modules/users/application/usecases/DeleteUserUseCase";
import { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import { UsersController } from "@/modules/users/infrastructure/http/UsersController";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createUsersController(): UsersController {
  const userRepo = new PrismaUserRepository();
  const passwordHasher = new Argon2PasswordHasher();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());

  return new UsersController(
    new GetAccountDashboardUseCase(userRepo),
    new AdminCreateAccountUseCase(userRepo, passwordHasher, auditLogger),
    new AdminUpdateAccountUseCase(userRepo, passwordHasher, auditLogger),
    new DeleteUserUseCase(userRepo, auditLogger),
  );
}
