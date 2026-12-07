import type { LoginInput, LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import type { LogoutUseCase } from "@/modules/auth/application/usecases/LogoutUseCase";
import type {
  RegisterPengurusInput,
  RegisterPengurusUseCase,
  RequestMetadata,
} from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { RequestPasswordResetUseCase } from "@/modules/auth/application/usecases/RequestPasswordResetUseCase";
import type {
  ResetPasswordInput,
  ResetPasswordUseCase,
} from "@/modules/auth/application/usecases/ResetPasswordUseCase";
import type {
  VerifyEmailOtpInput,
  VerifyEmailOtpUseCase,
} from "@/modules/auth/application/usecases/VerifyEmailOtpUseCase";
import type { AuthenticatedActor } from "@/security/Permissions";

export class AuthService {
  constructor(
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly registerUseCase: RegisterPengurusUseCase,
    private readonly verifyEmailOtpUseCase: VerifyEmailOtpUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
  ) {}

  login(input: LoginInput, meta: RequestMetadata) {
    return this.loginUseCase.execute(input, meta);
  }

  logout(actor: AuthenticatedActor | null, meta: RequestMetadata) {
    return this.logoutUseCase.execute(actor, meta);
  }

  register(input: RegisterPengurusInput, meta: RequestMetadata) {
    return this.registerUseCase.execute(input, meta);
  }

  verifyEmail(input: VerifyEmailOtpInput, meta: RequestMetadata) {
    return this.verifyEmailOtpUseCase.execute(input, meta);
  }

  requestPasswordReset(email: string, meta: RequestMetadata) {
    return this.requestPasswordResetUseCase.execute(email, meta);
  }

  resetPassword(input: ResetPasswordInput, meta: RequestMetadata) {
    return this.resetPasswordUseCase.execute(input, meta);
  }
}
