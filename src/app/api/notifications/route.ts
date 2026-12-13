import type { NextRequest } from "next/server";
import { createNotificationController } from "./_factory";

export async function GET(request: NextRequest) {
    return createNotificationController().handlePaginate(request);
}

export async function POST(request: NextRequest) {
    return createNotificationController().handleCreate(request);
}

export async function PATCH(request: NextRequest) {
    return createNotificationController().handleMarkAllAsRead(request);
}