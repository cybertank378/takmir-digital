import type { NextRequest } from "next/server";
import { createNotificationController } from "../../_factory";

interface RestoreNotificationRouteContext {
    readonly params: Promise<{ readonly id: string }>;
}

export async function POST(
    request: NextRequest,
    context: RestoreNotificationRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleRestore(id, request);
}

export async function PATCH(
    request: NextRequest,
    context: RestoreNotificationRouteContext,
) {
    const { id } = await context.params;
    return createNotificationController().handleRestore(id, request);
}