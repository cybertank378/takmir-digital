import type { NextRequest } from "next/server";
import { createPublicationController } from "@/app/api/publications/_factory";

export async function PATCH(
    request: NextRequest,
    context: { params: Promise<{ id: string }> },
) {
    const { id } = await context.params;
    return createPublicationController().review(request, id);
}