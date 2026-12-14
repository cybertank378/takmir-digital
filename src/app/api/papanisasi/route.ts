import type { NextRequest } from "next/server";
import { createPapanisasiController } from "@/app/api/papanisasi/_factory";

export async function GET(request: NextRequest) {
  return createPapanisasiController().handleList(request);
}

export async function POST(request: NextRequest) {
  return createPapanisasiController().handleCreate(request);
}
