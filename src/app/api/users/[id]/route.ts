import { type NextRequest, NextResponse } from "next/server";
import { createUsersController } from "@/app/api/users/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const { id } = await context.params;
  const actor = await getAuthenticatedActor();
  return createUsersController().update(request, id, actor);
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const { id } = await context.params;
  const actor = await getAuthenticatedActor();
  return createUsersController().delete(request, id, actor);
}
