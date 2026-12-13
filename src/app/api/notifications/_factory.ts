import { AutonomousWorkflowNotifier } from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type { WhatsAppGatewayPort } from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import { MetaCloudWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/MetaCloudWhatsAppGatewayAdapter";
import { SelfHostedWhatsAppGatewayAdapter } from "@/modules/notifications/infrastructure/gateways/SelfHostedWhatsAppGatewayAdapter";
import { NotificationController } from "@/modules/notifications/infrastructure/http/NotificationController";
import { NotificationRepository } from "@/modules/notifications/infrastructure/repo/NotificationRepository";

export function createWhatsAppGateway(): WhatsAppGatewayPort {
    const provider = (process.env.WA_PROVIDER ?? "cloud_api").trim().toLowerCase();
    if (provider === "self_hosted") {
        return new SelfHostedWhatsAppGatewayAdapter();
    }
    return new MetaCloudWhatsAppGatewayAdapter();
}

export function createNotificationService(): NotificationService {
    const repository = new NotificationRepository();
    const whatsAppGateway = createWhatsAppGateway();
    return new NotificationService(repository, whatsAppGateway);
}

export function createAutonomousWorkflowNotifier(): AutonomousWorkflowNotifier {
    return new AutonomousWorkflowNotifier(createNotificationService());
}

export function createNotificationController(): NotificationController {
    return new NotificationController(createNotificationService());
}