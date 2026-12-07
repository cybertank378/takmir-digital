import type { NextRequest, NextResponse } from "next/server";
import { createPublicPortalController } from "@/app/api/public/_factory";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const controller = createPublicPortalController();
  return controller.getDirectory(request);
}
