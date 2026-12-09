import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { err, ok, type Result } from "@/core/base/Result";
import {
  type DomainError,
  ForbiddenError,
  UnauthorizedError,
} from "@/core/errors/DomainError";
import { UserRole } from "@/libs/enums";
import type { AdminCreateAccountUseCase } from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import type { AdminUpdateAccountUseCase } from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import type { DeleteUserUseCase } from "@/modules/users/application/usecases/DeleteUserUseCase";
import type { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  deleteUserIdSchema,
  userFiltersSchema,
} from "@/modules/users/infrastructure/validators/users.validator";
import { canAccess } from "@/security/fieldGuard";
import type { Permission } from "@/security/rbacConfig";

export type { Permission };

export interface AuthenticatedActor {
  readonly userId: string;
  readonly role: DomainUserRole;
  readonly mosqueId: string | null;
  readonly sessionVersion: number;
  readonly name: string;
  readonly email: string;
}

export function assertAuthenticated(
  actor: AuthenticatedActor | null,
): Result<AuthenticatedActor, DomainError> {
  if (!actor) {
    return err(new UnauthorizedError("Sesi tidak valid atau telah berakhir."));
  }
  return ok(actor);
}

export function assertRole(
  actor: AuthenticatedActor | null,
  allowedRoles: readonly DomainUserRole[],
): Result<AuthenticatedActor, DomainError> {
  const authResult = assertAuthenticated(actor);
  if (!authResult.ok) {
    return authResult;
  }

  if (!allowedRoles.includes(authResult.value.role)) {
    return err(new ForbiddenError("Anda tidak memiliki hak akses untuk tindakan ini."));
  }

  return ok(authResult.value);
}

export function assertPermission(
  actor: AuthenticatedActor | null,
  permission: Permission,
): Result<AuthenticatedActor, DomainError> {
  const authResult = assertAuthenticated(actor);
  if (!authResult.ok) {
    return authResult;
  }

  if (!canAccess(authResult.value.role, permission)) {
    return err(new ForbiddenError("Anda tidak memiliki izin untuk tindakan ini."));
  }

  return ok(authResult.value);
}

export function assertMosqueOwnership(
  actor: AuthenticatedActor,
  targetMosqueId: string,
): Result<AuthenticatedActor, DomainError> {
  if (actor.role === UserRole.ADMIN_LTMNU || actor.role === UserRole.SUPER_ADMIN) {
    return ok(actor);
  }

  if (actor.mosqueId !== targetMosqueId) {
    return err(new ForbiddenError("Anda tidak berhak mengakses data masjid lain."));
  }

  return ok(actor);
}

function extractRequestMeta(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress =
    forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
  const userAgent = request.headers.get("user-agent") || null;
  return { ipAddress, userAgent };
}

function mapDomainErrorToResponse(error: DomainError) {
  const status = error.statusCode ?? 400;
  return NextResponse.json(
    {
      error: error.message,
      code: error.code,
      ...("fieldErrors" in error ? { fieldErrors: error.fieldErrors } : {}),
    },
    { status },
  );
}

export class UsersController {
  constructor(
    private readonly getDashboardUseCase: GetAccountDashboardUseCase,
    private readonly createAccountUseCase: AdminCreateAccountUseCase,
    private readonly updateAccountUseCase: AdminUpdateAccountUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) { }

  async list(request: NextRequest, actor: AuthenticatedActor | null): Promise<NextResponse> {
    const { searchParams } = request.nextUrl;

    const rawFilters = {
      search: searchParams.get("search") ?? undefined,
      role: searchParams.get("role") ?? undefined,
      status: searchParams.get("status") ?? undefined,
    };

    const parsed = userFiltersSchema.safeParse(rawFilters);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Parameter filter tidak valid",
          code: "VALIDATION_ERROR",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const result = await this.getDashboardUseCase.execute(actor, parsed.data);
    if (!result.ok) {
      return mapDomainErrorToResponse(result.error);
    }

    return NextResponse.json(result.value, { status: 200 });
  }

  async create(request: NextRequest, actor: AuthenticatedActor | null): Promise<NextResponse> {
    const body = await request.json().catch(() => null);

    const parsed = adminCreateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data akun baru tidak valid",
          code: "VALIDATION_ERROR",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const meta = extractRequestMeta(request);
    const result = await this.createAccountUseCase.execute(actor, parsed.data, meta);
    if (!result.ok) {
      return mapDomainErrorToResponse(result.error);
    }

    return NextResponse.json({ user: result.value }, { status: 201 });
  }

  async update(
    request: NextRequest,
    id: string,
    actor: AuthenticatedActor | null,
  ): Promise<NextResponse> {
    const idCheck = deleteUserIdSchema.safeParse({ id });
    if (!idCheck.success) {
      return NextResponse.json(
        {
          error: "ID pengguna tidak valid",
          code: "VALIDATION_ERROR",
          fieldErrors: idCheck.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const body = await request.json().catch(() => null);

    const parsed = adminUpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Data pembaruan akun tidak valid",
          code: "VALIDATION_ERROR",
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const meta = extractRequestMeta(request);
    const result = await this.updateAccountUseCase.execute(
      actor,
      {
        userId: idCheck.data.id,
        name: parsed.data.name,
        phone: parsed.data.phone,
        password: parsed.data.password || undefined,
        role: parsed.data.role,
        status: parsed.data.status,
        mosqueId: parsed.data.mosqueId,
      },
      meta,
    );

    if (!result.ok) {
      return mapDomainErrorToResponse(result.error);
    }

    return NextResponse.json({ user: result.value }, { status: 200 });
  }

  async delete(
    request: NextRequest,
    id: string,
    actor: AuthenticatedActor | null,
  ): Promise<NextResponse> {
    const idCheck = deleteUserIdSchema.safeParse({ id });
    if (!idCheck.success) {
      return NextResponse.json(
        {
          error: "ID pengguna tidak valid",
          code: "VALIDATION_ERROR",
          fieldErrors: idCheck.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const meta = extractRequestMeta(request);
    const result = await this.deleteUserUseCase.execute(
      actor,
      { userId: idCheck.data.id },
      meta,
    );

    if (!result.ok) {
      return mapDomainErrorToResponse(result.error);
    }

    return NextResponse.json({ deleted: true, id: idCheck.data.id }, { status: 200 });
  }
}