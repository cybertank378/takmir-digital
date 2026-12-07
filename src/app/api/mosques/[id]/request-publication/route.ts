import { type NextRequest, NextResponse } from "next/server";
import { createMosquesController } from "@/app/api/mosques/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const actor = await getAuthenticatedActor();
  const { id } = await context.params;
  return createMosquesController().requestPublication(request, actor, id);
}
