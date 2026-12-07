import type { NextRequest, NextResponse } from "next/server";
import { createDashboardController } from "@/app/api/dashboard/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function GET(_request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  return createDashboardController().getAdminStats(actor);
}
