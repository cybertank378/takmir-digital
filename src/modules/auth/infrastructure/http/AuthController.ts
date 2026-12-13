import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { err, ok } from "@/core/base/Result";
import { RateLimitError, UnauthorizedError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { UserRole } from "@/libs/enums";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { ChangePasswordUseCase } from "@/modules/auth/application/usecases/ChangePasswordUseCase";
import type { DevQuickLoginUseCase } from "@/modules/auth/application/usecases/DevQuickLoginUseCase";
import type { LoginUseCase } from "@/modules/auth/application/usecases/LoginUseCase";
import type { LogoutUseCase } from "@/modules/auth/application/usecases/LogoutUseCase";
import type { RegisterPengurusUseCase } from "@/modules/auth/application/usecases/RegisterPengurusUseCase";
import type { RequestPasswordResetUseCase } from "@/modules/auth/application/usecases/RequestPasswordResetUseCase";
import type { ResetPasswordUseCase } from "@/modules/auth/application/usecases/ResetPasswordUseCase";
import type { VerifyEmailOtpUseCase } from "@/modules/auth/application/usecases/VerifyEmailOtpUseCase";
import { SESSION_COOKIE_NAME } from "@/modules/auth/infrastructure/session/JoseSessionManager";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerPengurusSchema,
  resetPasswordSchema,
  verifyEmailOtpSchema,
} from "@/modules/auth/infrastructure/validators/auth.validator";
import type { AuthenticatedActor } from "@/security/Permissions";
import { authRateLimiters } from "@/security/rateLimiter";

export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterPengurusUseCase,
    private readonly verifyEmailUseCase: VerifyEmailOtpUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly logoutUseCase: LogoutUseCase,
    private readonly forgotPasswordUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
    private readonly changePasswordUseCase: ChangePasswordUseCase,
    private readonly devQuickLoginUseCase: DevQuickLoginUseCase,
  ) {}

  private enforceRateLimit(
    request: Request,
    limiterKey: keyof typeof authRateLimiters,
  ): NextResponse | null {
    const ip = getIpAddressFromHeaders(request.headers) ?? "unknown";
    const status = authRateLimiters[limiterKey].consume(ip);
    if (!status.allowed) {
      const error = new RateLimitError();
      return NextResponse.json(
        { ok: false, code: error.code, message: error.message },
        {
          status: error.statusCode,
          headers: { "Retry-After": String(status.retryAfterSeconds) },
        },
      );
    }
    return null;
  }

  async register(request: Request) {
    const limited = this.enforceRateLimit(request, "register");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = registerPengurusSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.registerUseCase.execute(parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 201);
  }

  async verifyEmail(request: Request) {
    const limited = this.enforceRateLimit(request, "verifyEmail");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = verifyEmailOtpSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.verifyEmailUseCase.execute(parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async login(request: Request) {
    const limited = this.enforceRateLimit(request, "login");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.loginUseCase.execute(parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async logout(request: Request, actor: AuthenticatedActor | null) {
    const result = await this.logoutUseCase.execute(actor, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async forgotPassword(request: Request) {
    const limited = this.enforceRateLimit(request, "forgotPassword");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.forgotPasswordUseCase.execute(parsed.data.email, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async resetPassword(request: Request) {
    const limited = this.enforceRateLimit(request, "resetPassword");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.resetPasswordUseCase.execute(parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async changePassword(request: Request, actor: AuthenticatedActor | null) {
    const limited = this.enforceRateLimit(request, "resetPassword");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.changePasswordUseCase.execute(actor, parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  me(actor: AuthenticatedActor | null, request?: NextRequest) {
    if (!actor) {
      const response = resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
      if (request?.cookies.has(SESSION_COOKIE_NAME)) {
        response.cookies.set(SESSION_COOKIE_NAME, "", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 0,
        });
      }
      return response;
    }
    return resultToHttpResponse(ok(actor), 200);
  }

  async devQuickLogin(request: Request) {
    const limited = this.enforceRateLimit(request, "login");
    if (limited) return limited;

    const body: unknown = await request.json().catch(() => null);
    const parsed = z.object({ role: z.nativeEnum(UserRole) }).safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.devQuickLoginUseCase.execute(parsed.data.role, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }
}
