// src/app/api/notifications/[id]/restore/route.ts
import { createNotificationController } from "@/app/api/notifications/_factory";

export async function POST(
    request: Request,
    context: { params: Promise<{ id: string }> },
): Promise<Response> {
    const { id } = await context.params;
    return createNotificationController().restore(request, id);
}