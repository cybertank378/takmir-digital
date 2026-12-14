import type { NextRequest } from "next/server";
import { createReportsController } from "@/app/api/reports/_factory";

export async function GET(request: NextRequest) {
  return createReportsController().handleExport(request);
}
