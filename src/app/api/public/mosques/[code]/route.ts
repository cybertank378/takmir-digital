import type { NextRequest, NextResponse } from "next/server";
import { createPublicMosqueProfileController } from "@/app/api/public/_factory";

interface RouteContext {
    params: Promise<{ code: string }>;
}

export async function GET(
    request: NextRequest,
    context: RouteContext,
): Promise<NextResponse> {
    const { code } = await context.params;
    const controller = createPublicMosqueProfileController();
    return controller.getByCode(request, decodeURIComponent(code));
}