import { AutonomousWorkflowNotifier } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type { WhatsAppGatewayPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { MetaCloudWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/MetaCloudWhatsAppGatewayAdapter";
import { SelfHostedWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/SelfHostedWhatsAppGatewayAdapter";
import { NotificationController } from "@/modules/notifications/infrastructure/http/NotificationController";
import { NotificationRepository } from "@/modules/notifications/infrastructure/repo/NotificationRepository";

const DEFAULT_WA_BLAST_DELAY_MS = 1_500;

function resolveBlastDelayMs(): number {
    const raw = process.env.WA_BLAST_DELAY_MS?.trim();
    if (!raw) return DEFAULT_WA_BLAST_DELAY_MS;
    const parsed = Number.parseInt(raw, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_WA_BLAST_DELAY_MS;
}

export function createWhatsAppGateway(): WhatsAppGatewayPort {
    const provider = (process.env.WA_PROVIDER ?? "self_hosted").trim().toLowerCase();
    if (provider === "cloud_api") {
        return new MetaCloudWhatsAppGatewayAdapter();
    }
    return new SelfHostedWhatsAppGatewayAdapter();
}

export function createNotificationService(): NotificationService {
    const repository = new NotificationRepository();
    const whatsAppGateway = createWhatsAppGateway();
    return new NotificationService(repository, whatsAppGateway, {
        delayMs: resolveBlastDelayMs(),
    });
}

export function createAutonomousWorkflowNotifier(): AutonomousWorkflowNotifier {
    return new AutonomousWorkflowNotifier(createNotificationService());
}

export function createNotificationController(): NotificationController {
    return new NotificationController(createNotificationService());
}