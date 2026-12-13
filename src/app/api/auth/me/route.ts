import type { NextRequest, NextResponse } from "next/server";
import { createAuthController } from "@/app/api/auth/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createAuthController().me(actor, request);
}
