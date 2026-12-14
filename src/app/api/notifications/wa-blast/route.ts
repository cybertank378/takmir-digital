import type { NextRequest } from "next/server";
import { createNotificationController } from "../_factory";

export async function POST(request: NextRequest) {
    return createNotificationController().handleSendWorkflowBlast(request);
}