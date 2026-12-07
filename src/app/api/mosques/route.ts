import type { NextRequest, NextResponse } from "next/server";
import { createMosqueVerificationController } from "@/app/api/mosques/_verificationFactory";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createMosqueVerificationController().listMosques(request, actor);
}
