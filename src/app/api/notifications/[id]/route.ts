import type { NextRequest } from "next/server";
import { createNotificationController } from "../_factory";

interface NotificationItemRouteContext {
    readonly params: Promise<{ readonly id: string }>;
}

export async function GET(
    request: NextRequest,
    context: NotificationItemRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleGetById(id, request);
}

export async function PATCH(
    request: NextRequest,
    context: NotificationItemRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleUpdate(id, request);
}

export async function DELETE(
    request: NextRequest,
    context: NotificationItemRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleDelete(id, request);
}