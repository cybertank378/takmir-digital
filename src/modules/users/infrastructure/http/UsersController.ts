import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { AdminCreateAccountUseCase } from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import type { AdminUpdateAccountUseCase } from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import type { DeleteUserUseCase } from "@/modules/users/application/usecases/DeleteUserUseCase";
import type { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  deleteUserIdSchema,
  userFiltersSchema,
} from "@/modules/users/infrastructure/validators/users.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export type { AuthenticatedActor };

function extractRequestMeta(request: NextRequest) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const ipAddress = forwardedFor?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || null;
  const userAgent = request.headers.get("user-agent") || null;
  return { ipAddress, userAgent };
}

export class UsersController {
  constructor(
    private readonly getDashboardUseCase: GetAccountDashboardUseCase,
    private readonly createAccountUseCase: AdminCreateAccountUseCase,
    private readonly updateAccountUseCase: AdminUpdateAccountUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
  ) {}

  async list(request: NextRequest, actor: AuthenticatedActor | null): Promise<NextResponse> {
    const { searchParams } = request.nextUrl;

    const rawFilters = {
      search: searchParams.get("search") ?? undefined,
      role: searchParams.get("role") ?? undefined,
      status: searchParams.get("status") ?? undefined,
      page: searchParams.get("page") ?? undefined,
      limit: searchParams.get("limit") ?? undefined,
    };

    const parsed = userFiltersSchema.safeParse(rawFilters);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.getDashboardUseCase.execute(actor, parsed.data);
    if (!result.ok) {
      return resultToHttpResponse(result);
    }

    return NextResponse.json(result.value, { status: 200 });
  }

  async create(request: NextRequest, actor: AuthenticatedActor | null): Promise<NextResponse> {
    const body = await request.json().catch(() => null);

    const parsed = adminCreateUserSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const meta = extractRequestMeta(request);
    const result = await this.createAccountUseCase.execute(actor, parsed.data, meta);
    if (!result.ok) {
      return resultToHttpResponse(result);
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
      return resultToHttpResponse(err(handleZodError(idCheck.error)));
    }

    const body = await request.json().catch(() => null);

    const parsed = adminUpdateUserSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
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
        districtCode: parsed.data.districtCode,
      },
      meta,
    );

    if (!result.ok) {
      return resultToHttpResponse(result);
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
      return resultToHttpResponse(err(handleZodError(idCheck.error)));
    }

    const meta = extractRequestMeta(request);
    const result = await this.deleteUserUseCase.execute(actor, { userId: idCheck.data.id }, meta);

    if (!result.ok) {
      return resultToHttpResponse(result);
    }

    return NextResponse.json({ deleted: true, id: idCheck.data.id }, { status: 200 });
  }
}
