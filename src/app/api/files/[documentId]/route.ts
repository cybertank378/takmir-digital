import type { NextRequest, NextResponse } from "next/server";
import { createMosquesController } from "@/app/api/mosques/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface RouteContext {
  readonly params: Promise<{ readonly documentId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  const { documentId } = await context.params;
  return createMosquesController().downloadDocument(actor, documentId);
}
