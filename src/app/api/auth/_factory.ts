import { createAutonomousWorkflowNotifier } from "@/app/api/notifications/_factory";
import { ChangePasswordUseCase } from "@/modules/auth/application/usecases/ChangePasswordUseCase";
import { DevQuickLoginUseCase } from "@/modules/auth/application/usecases/DevQuickLoginUseCase";
import { LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import { LogoutUseCase } from "@/modules/auth/application/usecases/LogoutUseCase";
import { RegisterPengurusUseCase } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import { RequestPasswordResetUseCase } from "@/modules/auth/application/usecases/RequestPasswordResetUseCase";
import { ResetPasswordUseCase } from "@/modules/auth/application/usecases/ResetPasswordUseCase";
import { VerifyEmailOtpUseCase } from "@/modules/auth/application/usecases/VerifyEmailOtpUseCase";
import { Argon2PasswordHasher } from "@/modules/auth/infrastructure/crypto/Argon2PasswordHasher";
import { CryptoOtpGenerator } from "@/modules/auth/infrastructure/crypto/CryptoOtpGenerator";
import { NodemailerEmailAdapter } from "@/modules/auth/infrastructure/email/NodemailerEmailAdapter";
import { AuthController } from "@/modules/auth/infrastructure/http/AuthController";
import { PrismaAuthTokenRepository } from "@/modules/auth/infrastructure/repo/PrismaAuthTokenRepository";
import { PrismaRegionLookupAdapter } from "@/modules/auth/infrastructure/repo/PrismaRegionLookupAdapter";
import { PrismaRegistrationTransaction } from "@/modules/auth/infrastructure/repo/PrismaRegistrationTransaction";
import { JoseSessionManager } from "@/modules/auth/infrastructure/session/JoseSessionManager";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";
import { getAuditIpSalt } from "@/security/auditIpSalt";
import { PrismaAuditLogger } from "@/security/auditLogger";
import { PrismaAuditLogRepository } from "@/security/PrismaAuditLogRepository";

export function createAuthController(): AuthController {
  const userRepo = new PrismaUserRepository();
  const tokenRepo = new PrismaAuthTokenRepository();
  const regionLookup = new PrismaRegionLookupAdapter();
  const registrationTx = new PrismaRegistrationTransaction();
  const passwordHasher = new Argon2PasswordHasher();
  const otpGenerator = new CryptoOtpGenerator();
  const emailSender = new NodemailerEmailAdapter();
  const sessionManager = new JoseSessionManager();
  const auditLogger = new PrismaAuditLogger(new PrismaAuditLogRepository(), getAuditIpSalt());
  const workflowNotifier = createAutonomousWorkflowNotifier();

  return new AuthController(
    new RegisterPengurusUseCase(
      userRepo,
      regionLookup,
      passwordHasher,
      otpGenerator,
      registrationTx,
      emailSender,
      auditLogger,
      workflowNotifier,
    ),
    new VerifyEmailOtpUseCase(userRepo, tokenRepo, otpGenerator, auditLogger),
    new LoginUseCase(userRepo, passwordHasher, sessionManager, auditLogger),
    new LogoutUseCase(userRepo, sessionManager, auditLogger),
    new RequestPasswordResetUseCase(userRepo, tokenRepo, otpGenerator, emailSender, auditLogger),
    new ResetPasswordUseCase(userRepo, tokenRepo, otpGenerator, passwordHasher, auditLogger),
    new ChangePasswordUseCase(userRepo, passwordHasher, sessionManager, auditLogger),
    new DevQuickLoginUseCase(userRepo, sessionManager, auditLogger),
    auditLogger,
  );
}
