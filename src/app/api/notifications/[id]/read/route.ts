import type { NextRequest } from "next/server";
import { createNotificationController } from "../../_factory";

interface NotificationReadRouteContext {
    readonly params: Promise<{ readonly id: string }>;
}

/**
 * PATCH /api/notifications/[id]/read
 * Menandai satu notifikasi milik user yang sedang login sebagai sudah dibaca (is_read = true).
 */
export async function PATCH(
    request: NextRequest,
    context: NotificationReadRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleMarkAsRead(id, request);
}
