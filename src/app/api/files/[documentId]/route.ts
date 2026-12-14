import type { NextRequest, NextResponse } from "next/server";
import { createMosquesController } from "@/app/api/mosques/_factory";
import { createPapanisasiController } from "@/app/api/papanisasi/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface RouteContext {
  readonly params: Promise<{ readonly documentId: string }>;
}

export async function GET(request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  const { documentId } = await context.params;

  const mosqueResponse = await createMosquesController().downloadDocument(actor, documentId);
  if (mosqueResponse.status !== 404 || !actor) {
    return mosqueResponse;
  }

  return createPapanisasiController().handleGetPhoto(documentId, request);
}
