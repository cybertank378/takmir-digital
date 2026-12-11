// src/app/api/notifications/[id]/route.ts
import { createNotificationController } from "@/app/api/notifications/_factory";

export async function GET(
    request: Request,
    context: { params: Promise<{ id: string }> },
): Promise<Response> {
    const { id } = await context.params;
    return createNotificationController().detail(request, id);
}

export async function PATCH(
    request: Request,
    context: { params: Promise<{ id: string }> },
): Promise<Response> {
    const { id } = await context.params;
    return createNotificationController().update(request, id);
}

export async function DELETE(
    request: Request,
    context: { params: Promise<{ id: string }> },
): Promise<Response> {
    const { id } = await context.params;
    return createNotificationController().remove(request, id);
}