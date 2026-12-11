// src/app/api/notifications/route.ts
import { createNotificationController } from "@/app/api/notifications/_factory";

export async function GET(request: Request): Promise<Response> {
    return createNotificationController().list(request);
}

export async function POST(request: Request): Promise<Response> {
    return createNotificationController().create(request);
}