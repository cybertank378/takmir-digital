import type { NextRequest } from "next/server";
import { createPapanisasiController } from "@/app/api/papanisasi/_factory";

interface RouteContext {
  readonly params: Promise<{ readonly id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return createPapanisasiController().handleReview(id, request);
}
