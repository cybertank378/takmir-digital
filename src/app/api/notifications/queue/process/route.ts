import type { NextRequest } from "next/server";
import { createNotificationController } from "../../_factory";

/**
 * GET /api/notifications/queue/process
 * Mengambil statistik antrean pengiriman WAHA saat ini (Super Admin / CRON_SECRET).
 */
export async function GET(request: NextRequest) {
    return createNotificationController().handleGetQueueStats(request);
}

/**
 * POST /api/notifications/queue/process
 * Memproses / menguras antrean notifikasi WAHA yang PENDING atau jatuh tempo retry dari PostgreSQL.
 */
export async function POST(request: NextRequest) {
    return createNotificationController().handleProcessQueue(request);
}
