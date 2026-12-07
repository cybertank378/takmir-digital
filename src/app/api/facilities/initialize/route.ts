import { type NextRequest, NextResponse } from "next/server";
import { createFacilitiesController } from "@/app/api/facilities/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const actor = await getAuthenticatedActor();
  return createFacilitiesController().initializeDefaults(request, actor);
}
