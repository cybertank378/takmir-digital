import { type NextRequest, NextResponse } from "next/server";
import { createMasterDataController } from "@/app/api/master-data/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

interface RouteContext {
  readonly params: Promise<{ readonly entity: string; readonly id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { entity, id } = await context.params;
  const actor = await getAuthenticatedActor();
  return createMasterDataController().getById(actor, entity, decodeURIComponent(id));
}

export async function PATCH(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const { entity, id } = await context.params;
  const actor = await getAuthenticatedActor();
  return createMasterDataController().update(request, actor, entity, decodeURIComponent(id));
}

export async function DELETE(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const { entity, id } = await context.params;
  const actor = await getAuthenticatedActor();
  return createMasterDataController().remove(request, actor, entity, decodeURIComponent(id));
}
