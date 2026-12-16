import type { NextRequest, NextResponse } from "next/server";
import { createHealthController } from "@/app/api/health/_factory";

export const dynamic = "force-dynamic";

export async function GET(_request: NextRequest): Promise<NextResponse> {
  const controller = createHealthController();
  return controller.getHealth();
}
