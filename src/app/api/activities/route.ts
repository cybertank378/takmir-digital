import { type NextRequest, NextResponse } from "next/server";
import { createActivitiesController } from "@/app/api/activities/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createActivitiesController().getAssessment(request, actor);
}

export async function PATCH(request: NextRequest): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const actor = await getAuthenticatedActor();
  return createActivitiesController().saveSection(request, actor);
}
