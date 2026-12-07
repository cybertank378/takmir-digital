import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { AdminCreateAccountUseCase } from "@/modules/users/application/usecases/AdminCreateAccountUseCase";
import type { AdminUpdateAccountUseCase } from "@/modules/users/application/usecases/AdminUpdateAccountUseCase";
import type { GetAccountDashboardUseCase } from "@/modules/users/application/usecases/GetAccountDashboardUseCase";
import {
  adminCreateUserSchema,
  adminUpdateUserSchema,
  userFiltersSchema,
} from "@/modules/users/infrastructure/validators/users.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class UsersController {
  constructor(
    private readonly getDashboardUseCase: GetAccountDashboardUseCase,
    private readonly createAccountUseCase: AdminCreateAccountUseCase,
    private readonly updateAccountUseCase: AdminUpdateAccountUseCase,
  ) {}

  async list(request: Request, actor: AuthenticatedActor | null) {
    const url = new URL(request.url);
    const parsed = userFiltersSchema.safeParse({
      search: url.searchParams.get("search") || undefined,
      role: url.searchParams.get("role") || undefined,
      status: url.searchParams.get("status") || undefined,
    });

    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.getDashboardUseCase.execute(actor, parsed.data);
    return resultToHttpResponse(result, 200);
  }

  async create(request: Request, actor: AuthenticatedActor | null) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = adminCreateUserSchema.safeParse(body);

    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.createAccountUseCase.execute(actor, parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    return resultToHttpResponse(result, 201);
  }

  async update(request: Request, actor: AuthenticatedActor | null, userId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = adminUpdateUserSchema.safeParse(body);

    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.updateAccountUseCase.execute(
      actor,
      {
        userId,
        ...parsed.data,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );

    return resultToHttpResponse(result, 200);
  }
}
