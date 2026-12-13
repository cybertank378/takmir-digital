import type { NextRequest } from "next/server";
import { createNotificationController } from "../_factory";

/**
 * POST /api/notifications/workflow-event
 * Memicu notifikasi dual-channel (Database Web Dashboard + Async WAHA Queue) untuk:
 * - PHASE_1_SUBMISSION (Pengurus Masjid -> Admin LTMNU + Konfirmasi Pengurus Masjid)
 * - PHASE_2_ESCALATION (Admin LTMNU -> Super Admin + Konfirmasi Admin LTMNU)
 * - PHASE_3_DECISION   (Super Admin -> Admin LTMNU + Pengurus Masjid)
 */
export async function POST(request: NextRequest) {
    return createNotificationController().handleTriggerWorkflowPhase(request);
}
