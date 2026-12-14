import { AutonomousWorkflowNotifier } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type {
    WhatsAppGatewayPort,
    WhatsAppQueuePort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { MetaCloudWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/MetaCloudWhatsAppGatewayAdapter";
import { SelfHostedWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/SelfHostedWhatsAppGatewayAdapter";
import { NotificationController } from "@/modules/notifications/infrastructure/http/NotificationController";
import { WhatsAppNotificationQueue } from "@/modules/notifications/infrastructure/queue/WhatsAppNotificationQueue";
import { NotificationRepository } from "@/modules/notifications/infrastructure/repo/NotificationRepository";

const DEFAULT_WA_BLAST_DELAY_MS = 1_500;
const DEFAULT_WA_QUEUE_MAX_ATTEMPTS = 3;
const DEFAULT_WA_QUEUE_RETRY_BASE_MS = 5_000;

const globalForWaQueue = globalThis as unknown as {
    takmirWaNotificationQueue?: WhatsAppNotificationQueue;
};

function parsePositiveIntEnv(
    raw: string | undefined,
    fallback: number,
    min = 0,
): number {
    const trimmed = raw?.trim();
    if (!trimmed) return fallback;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isFinite(parsed) && parsed >= min ? parsed : fallback;
}

function resolveBlastDelayMs(): number {
    return parsePositiveIntEnv(process.env.WA_BLAST_DELAY_MS, DEFAULT_WA_BLAST_DELAY_MS, 0);
}

function resolveQueueMaxAttempts(): number {
    return parsePositiveIntEnv(
        process.env.WA_QUEUE_MAX_ATTEMPTS,
        DEFAULT_WA_QUEUE_MAX_ATTEMPTS,
        1,
    );
}

function resolveQueueRetryBaseMs(): number {
    return parsePositiveIntEnv(
        process.env.WA_QUEUE_RETRY_BASE_MS,
        DEFAULT_WA_QUEUE_RETRY_BASE_MS,
        0,
    );
}

export function createWhatsAppGateway(): WhatsAppGatewayPort {
    const provider = (process.env.WA_PROVIDER ?? "self_hosted").trim().toLowerCase();
    if (provider === "cloud_api") {
        return new MetaCloudWhatsAppGatewayAdapter();
    }
    return new SelfHostedWhatsAppGatewayAdapter();
}

export function getWhatsAppNotificationQueue(
    repository?: NotificationRepository,
    gateway?: WhatsAppGatewayPort,
): WhatsAppQueuePort {
    if (!globalForWaQueue.takmirWaNotificationQueue) {
        globalForWaQueue.takmirWaNotificationQueue = new WhatsAppNotificationQueue(
            repository ?? new NotificationRepository(),
            gateway ?? createWhatsAppGateway(),
            {
                delayMs: resolveBlastDelayMs(),
                maxAttempts: resolveQueueMaxAttempts(),
                retryBaseDelayMs: resolveQueueRetryBaseMs(),
            },
        );
    }

    return globalForWaQueue.takmirWaNotificationQueue;
}

export function createNotificationService(): NotificationService {
    const repository = new NotificationRepository();
    const whatsAppGateway = createWhatsAppGateway();
    const whatsAppQueue = getWhatsAppNotificationQueue(repository, whatsAppGateway);
    return new NotificationService(repository, whatsAppGateway, {
        delayMs: resolveBlastDelayMs(),
        whatsAppQueue,
    });
}

export function createAutonomousWorkflowNotifier(): AutonomousWorkflowNotifier {
    return new AutonomousWorkflowNotifier(createNotificationService());
}

export function createNotificationController(): NotificationController {
    return new NotificationController(createNotificationService());
}