import type { NextRequest, NextResponse } from "next/server";
import { createMosquesController } from "@/app/api/mosques/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function GET(_request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createMosquesController().dashboard(actor);
}
