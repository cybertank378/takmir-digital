import { type NextRequest, NextResponse } from "next/server";
import { createMosqueVerificationController } from "@/app/api/mosques/_verificationFactory";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createMosqueVerificationController().listRegistrations(request, actor);
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  const actor = await getAuthenticatedActor();
  return createMosqueVerificationController().decideRegistration(request, actor);
}
