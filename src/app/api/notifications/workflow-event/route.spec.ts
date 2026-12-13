import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { UserRole } from "@/libs/enums";
import type { WorkflowNotificationPort } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import { NotificationController } from "@/modules/notifications/infrastructure/http/NotificationController";

const { mockResolveNotificationActor } = vi.hoisted(() => ({
    mockResolveNotificationActor: vi.fn(),
}));

vi.mock(
    "@/modules/notifications/infrastructure/http/resolveNotificationActor",
    () => ({
        resolveNotificationActor: mockResolveNotificationActor,
    }),
);

vi.mock("@/security/csrfOriginCheck", () => ({
    isAllowedMutationOrigin: vi.fn(() => true),
}));

function createMocks() {
    const service = {
        update: vi.fn(),
        processWhatsAppQueue: vi.fn(),
        getWhatsAppQueueStats: vi.fn(() => ({
            queuedCount: 2,
            isProcessing: false,
            maxAttempts: 3,
            delayMs: 1_500,
            retryBaseDelayMs: 5_000,
        })),
    } as unknown as NotificationService;

    const workflowNotifier: WorkflowNotificationPort = {
        notifySubmission: vi.fn(),
        notifyApproval: vi.fn(),
        notifyRejection: vi.fn(),
        triggerPhaseEvent: vi.fn(async () => ({
            phase: "PHASE_1_SUBMISSION" as const,
            referenceId: "11111111-1111-4111-8111-111111111111",
            targets: [
                {
                    roleTarget: UserRole.ADMIN_LTMNU,
                    stateCode: "DIAJUKAN",
                    totalRecipients: 2,
                    inAppCreatedCount: 2,
                    waQueuedCount: 2,
                    waSentCount: 0,
                    waSkippedCount: 0,
                    waFailedCount: 0,
                },
            ],
        })),
    };

    const controller = new NotificationController(service, workflowNotifier);
    return { service, workflowNotifier, controller };
}

describe("NotificationController — Dual-Channel Workflow Phase, Mark-As-Read, and Queue Endpoints", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it("handleTriggerWorkflowPhase() mengizinkan PENGURUS_MASJID memicu PHASE_1_SUBMISSION dengan HTTP 202", async () => {
        const { controller, workflowNotifier } = createMocks();
        mockResolveNotificationActor.mockResolvedValue({
            ok: true,
            actor: { userId: "pm-1", role: UserRole.PENGURUS_MASJID },
        });

        const req = new NextRequest("http://localhost:3006/api/notifications/workflow-event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                phase: "PHASE_1_SUBMISSION",
                type: "qr_code",
                referenceId: "11111111-1111-4111-8111-111111111111",
                mosqueId: "22222222-2222-4222-8222-222222222222",
                mosqueName: "Masjid Al-Fattah",
            }),
        });

        const res = await controller.handleTriggerWorkflowPhase(req);
        const body = await res.json();

        expect(res.status).toBe(202);
        expect(body.success).toBe(true);
        expect(body.data.phase).toBe("PHASE_1_SUBMISSION");
        expect(workflowNotifier.triggerPhaseEvent).toHaveBeenCalledTimes(1);
    });

    it("handleTriggerWorkflowPhase() menolak PENGURUS_MASJID untuk memicu PHASE_3_DECISION dengan HTTP 403", async () => {
        const { controller, workflowNotifier } = createMocks();
        mockResolveNotificationActor.mockResolvedValue({
            ok: true,
            actor: { userId: "pm-1", role: UserRole.PENGURUS_MASJID },
        });

        const req = new NextRequest("http://localhost:3006/api/notifications/workflow-event", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                phase: "PHASE_3_DECISION",
                type: "verifikasi",
                decision: "TERVERIFIKASI",
            }),
        });

        const res = await controller.handleTriggerWorkflowPhase(req);

        expect(res.status).toBe(403);
        expect(workflowNotifier.triggerPhaseEvent).not.toHaveBeenCalled();
    });

    it("handleMarkAsRead() menandai satu notifikasi isRead=true untuk pemiliknya", async () => {
        const { controller, service } = createMocks();
        mockResolveNotificationActor.mockResolvedValue({
            ok: true,
            actor: { userId: "pm-1", role: UserRole.PENGURUS_MASJID },
        });
        vi.mocked(service.update).mockResolvedValue({
            ok: true,
            value: {
                id: "11111111-1111-4111-8111-111111111111",
                isRead: true,
            } as never,
        });

        const req = new NextRequest(
            "http://localhost:3006/api/notifications/11111111-1111-4111-8111-111111111111/read",
            { method: "PATCH" },
        );

        const res = await controller.handleMarkAsRead(
            "11111111-1111-4111-8111-111111111111",
            req,
        );

        expect(res.status).toBe(200);
        expect(service.update).toHaveBeenCalledWith({
            id: "11111111-1111-4111-8111-111111111111",
            actorId: "pm-1",
            actorRole: UserRole.PENGURUS_MASJID,
            data: { isRead: true },
        });
    });

    it("handleProcessQueue() mengizinkan SUPER_ADMIN menguras antrean WAHA", async () => {
        const { controller, service } = createMocks();
        mockResolveNotificationActor.mockResolvedValue({
            ok: true,
            actor: { userId: "sa-1", role: UserRole.SUPER_ADMIN },
        });
        vi.mocked(service.processWhatsAppQueue).mockResolvedValue({
            ok: true,
            value: {
                processedCount: 3,
                sentCount: 2,
                retriedCount: 1,
                failedCount: 0,
                skippedCount: 0,
                remainingQueuedCount: 0,
            },
        });

        const req = new NextRequest("http://localhost:3006/api/notifications/queue/process", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ limit: 25 }),
        });

        const res = await controller.handleProcessQueue(req);
        const body = await res.json();

        expect(res.status).toBe(200);
        expect(body.success).toBe(true);
        expect(body.data.sentCount).toBe(2);
        expect(service.processWhatsAppQueue).toHaveBeenCalledWith(25);
    });
});
