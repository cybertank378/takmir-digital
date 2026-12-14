import type { NextRequest } from "next/server";
import { createPublicationController } from "@/app/api/publications/_factory";

export async function GET(
    request: NextRequest,
    context: { params: Promise<{ id: string }> },
) {
    const { id } = await context.params;
    return createPublicationController().getEvidenceById(request, id);
}