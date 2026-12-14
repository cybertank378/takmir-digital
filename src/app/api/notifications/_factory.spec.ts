import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    createNotificationController,
    createNotificationService,
    createWhatsAppGateway,
} from "./_factory";

const {
    mockRepositoryInstance,
    mockMetaGatewayInstance,
    mockSelfHostedGatewayInstance,
    mockServiceInstance,
    mockControllerInstance,
    MockNotificationRepository,
    MockMetaCloudWhatsAppGatewayAdapter,
    MockSelfHostedWhatsAppGatewayAdapter,
    MockNotificationService,
    MockNotificationController,
} = vi.hoisted(() => {
    const repoInstance = { kind: "NotificationRepository" };
    const metaGatewayInstance = { kind: "MetaCloudWhatsAppGatewayAdapter" };
    const selfHostedGatewayInstance = {
        kind: "SelfHostedWhatsAppGatewayAdapter",
    };
    const serviceInstance = { kind: "NotificationService" };
    const controllerInstance = { kind: "NotificationController" };

    return {
        mockRepositoryInstance: repoInstance,
        mockMetaGatewayInstance: metaGatewayInstance,
        mockSelfHostedGatewayInstance: selfHostedGatewayInstance,
        mockServiceInstance: serviceInstance,
        mockControllerInstance: controllerInstance,
        MockNotificationRepository: vi.fn(function () {
            return repoInstance;
        }),
        MockMetaCloudWhatsAppGatewayAdapter: vi.fn(function () {
            return metaGatewayInstance;
        }),
        MockSelfHostedWhatsAppGatewayAdapter: vi.fn(function () {
            return selfHostedGatewayInstance;
        }),
        MockNotificationService: vi.fn(function () {
            return serviceInstance;
        }),
        MockNotificationController: vi.fn(function () {
            return controllerInstance;
        }),
    };
});

vi.mock(
    "@/modules/notifications/infrastructure/repo/NotificationRepository",
    () => ({
        NotificationRepository: MockNotificationRepository,
    }),
);

vi.mock(
    "@/modules/notifications/infrastructure/gateways/MetaCloudWhatsAppGatewayAdapter",
    () => ({
        MetaCloudWhatsAppGatewayAdapter: MockMetaCloudWhatsAppGatewayAdapter,
    }),
);

vi.mock(
    "@/modules/notifications/infrastructure/gateways/SelfHostedWhatsAppGatewayAdapter",
    () => ({
        SelfHostedWhatsAppGatewayAdapter: MockSelfHostedWhatsAppGatewayAdapter,
    }),
);

vi.mock(
    "@/modules/notifications/application/services/NotificationService",
    () => ({
        NotificationService: MockNotificationService,
    }),
);

vi.mock(
    "@/modules/notifications/infrastructure/http/NotificationController",
    () => ({
        NotificationController: MockNotificationController,
    }),
);

describe("notifications _factory", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        vi.stubEnv("WA_PROVIDER", "cloud_api");
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("createWhatsAppGateway() mengembalikan SelfHostedWhatsAppGatewayAdapter saat WA_PROVIDER=self_hosted", () => {
        vi.stubEnv("WA_PROVIDER", "self_hosted");

        const gateway = createWhatsAppGateway();

        expect(MockSelfHostedWhatsAppGatewayAdapter).toHaveBeenCalledTimes(1);
        expect(MockMetaCloudWhatsAppGatewayAdapter).not.toHaveBeenCalled();
        expect(gateway).toBe(mockSelfHostedGatewayInstance);
    });

    it("createNotificationService() merakit Repository dan Gateway ke dalam NotificationService", () => {
        vi.stubEnv("WA_PROVIDER", "self_hosted");

        const service = createNotificationService();

        expect(MockNotificationRepository).toHaveBeenCalledTimes(1);
        expect(MockSelfHostedWhatsAppGatewayAdapter).toHaveBeenCalledTimes(1);
        expect(MockNotificationService).toHaveBeenCalledWith(
            mockRepositoryInstance,
            mockSelfHostedGatewayInstance,
            expect.objectContaining({
                delayMs: 1_500,
                whatsAppQueue: expect.objectContaining({
                    enqueue: expect.any(Function),
                    drainDueJobs: expect.any(Function),
                    getStats: expect.any(Function),
                }),
            }),
        );
        expect(service).toBe(mockServiceInstance);
    });

    it("createNotificationController() merakit NotificationService ke dalam NotificationController", () => {
        const controller = createNotificationController();

        expect(MockNotificationController).toHaveBeenCalledWith(
            mockServiceInstance,
        );
        expect(controller).toBe(mockControllerInstance);
    });
});