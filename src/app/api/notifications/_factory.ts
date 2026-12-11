import { UserRole } from "@/libs/enums";
import { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import { CreateNotificationUseCase } from "@/modules/notifications/application/usecases/CreateNotificationUseCase";
import { DeleteNotificationUseCase } from "@/modules/notifications/application/usecases/DeleteNotificationUseCase";
import { GetNotificationByIdUseCase } from "@/modules/notifications/application/usecases/GetNotificationByIdUseCase";
import { PaginateNotificationsUseCase } from "@/modules/notifications/application/usecases/PaginateNotificationsUseCase";
import { RestoreNotificationUseCase } from "@/modules/notifications/application/usecases/RestoreNotificationUseCase";
import { UpdateNotificationUseCase } from "@/modules/notifications/application/usecases/UpdateNotificationUseCase";
import { NotificationMapper } from "@/modules/notifications/domain/mappers/NotificationMapper";
import { NotificationAuthorizationPolicy } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";
import {
    NotificationController,
    type NotificationControllerDeps,
    type NotificationSessionActorResolver,
    WebSocketWhatsAppGateway,
} from "@/modules/notifications/infrastructure/http/NotificationController";
import {
    NotificationRepository,
    PrismaAdminRecipientProvider,
    type PrismaUserRecipientClient,
} from "@/modules/notifications/infrastructure/repo/NotificationRepository";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface NotificationApiFactory {
    readonly repository: NotificationRepository;
    readonly mapper: NotificationMapper;
    readonly policy: NotificationAuthorizationPolicy;
    readonly notificationService: NotificationService;
    readonly createUseCase: CreateNotificationUseCase;
    readonly getByIdUseCase: GetNotificationByIdUseCase;
    readonly paginateUseCase: PaginateNotificationsUseCase;
    readonly updateUseCase: UpdateNotificationUseCase;
    readonly deleteUseCase: DeleteNotificationUseCase;
    readonly restoreUseCase: RestoreNotificationUseCase;
    readonly resolveActor: NotificationSessionActorResolver;
    readonly controller: NotificationController;
}

export interface CreateNotificationApiFactoryOptions {
    readonly prismaClient?: PrismaUserRecipientClient;
    readonly wsUrl?: string;
    readonly wsSecret?: string;
    readonly wsTimeoutMs?: number;
    readonly repository?: NotificationRepository;
    readonly resolveActor?: NotificationSessionActorResolver;
}

type GlobalWithNotificationFactory = typeof globalThis & {
    __takmirNotificationRepository?: NotificationRepository;
    __takmirNotificationApiFactory?: NotificationApiFactory;
    prisma?: PrismaUserRecipientClient;
};

const globalWithNotificationApiFactory = globalThis as GlobalWithNotificationFactory;

function parseDomainUserRole(raw: string | null): DomainUserRole | null {
    if (
        raw === UserRole.SUPER_ADMIN ||
        raw === UserRole.ADMIN_LTMNU ||
        raw === UserRole.PENGURUS_MASJID
    ) {
        return raw;
    }
    return null;
}

const defaultSessionActorResolver: NotificationSessionActorResolver = async (request: Request) => {
    const role = parseDomainUserRole(request.headers.get("x-user-role"));
    if (!role) {
        return null;
    }

    return {
        id: request.headers.get("x-user-id")?.trim() || "session-user",
        name: request.headers.get("x-user-name")?.trim() || role,
        role,
    };
};

function getSharedRepository(provided?: NotificationRepository): NotificationRepository {
    if (provided) {
        return provided;
    }
    if (!globalWithNotificationApiFactory.__takmirNotificationRepository) {
        globalWithNotificationApiFactory.__takmirNotificationRepository = new NotificationRepository();
    }
    return globalWithNotificationApiFactory.__takmirNotificationRepository;
}

export function createNotificationApiFactory(
    options: CreateNotificationApiFactoryOptions = {},
): NotificationApiFactory {
    const repository = getSharedRepository(options.repository);
    const mapper = new NotificationMapper();
    const policy = new NotificationAuthorizationPolicy();

    const prismaClient: PrismaUserRecipientClient =
        options.prismaClient ??
        globalWithNotificationApiFactory.prisma ?? {
            user: {
                findMany: async () => [],
            },
        };

    const recipientProvider = new PrismaAdminRecipientProvider(prismaClient);
    const wsGateway = new WebSocketWhatsAppGateway(
        options.wsUrl ?? process.env.WS_NOTIFICATION_URL ?? "ws://localhost:3080",
        options.wsSecret ?? process.env.WS_NOTIFICATION_SECRET,
        options.wsTimeoutMs ?? 5000,
    );

    const notificationService = new NotificationService(recipientProvider, wsGateway);

    const createUseCase = new CreateNotificationUseCase(repository, mapper, notificationService);
    const getByIdUseCase = new GetNotificationByIdUseCase(repository, mapper);
    const paginateUseCase = new PaginateNotificationsUseCase(repository, mapper);
    const updateUseCase = new UpdateNotificationUseCase(repository, mapper);
    const deleteUseCase = new DeleteNotificationUseCase(repository);
    const restoreUseCase = new RestoreNotificationUseCase(repository);

    const resolveActor = options.resolveActor ?? defaultSessionActorResolver;

    const deps: NotificationControllerDeps = {
        policy,
        createUseCase,
        getByIdUseCase,
        paginateUseCase,
        updateUseCase,
        deleteUseCase,
        restoreUseCase,
    };

    const controller = new NotificationController(deps, resolveActor);

    return {
        repository,
        mapper,
        policy,
        notificationService,
        createUseCase,
        getByIdUseCase,
        paginateUseCase,
        updateUseCase,
        deleteUseCase,
        restoreUseCase,
        resolveActor,
        controller,
    };
}

export function getNotificationApiFactory(): NotificationApiFactory {
    if (!globalWithNotificationApiFactory.__takmirNotificationApiFactory) {
        globalWithNotificationApiFactory.__takmirNotificationApiFactory = createNotificationApiFactory();
    }
    return globalWithNotificationApiFactory.__takmirNotificationApiFactory;
}

export function createNotificationController(
    options: CreateNotificationApiFactoryOptions = {},
): NotificationController {
    return createNotificationApiFactory(options).controller;
}