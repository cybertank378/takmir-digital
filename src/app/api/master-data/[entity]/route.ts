import { type NextRequest, NextResponse } from "next/server";
import { createMasterDataController } from "@/app/api/master-data/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

interface RouteContext {
  readonly params: Promise<{ readonly entity: string }>;
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const { entity } = await context.params;
  const actor = await getAuthenticatedActor();
  return createMasterDataController().list(request, actor, entity);
}

export async function POST(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const { entity } = await context.params;
  const actor = await getAuthenticatedActor();
  return createMasterDataController().create(request, actor, entity);
}
