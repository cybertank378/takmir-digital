// src/modules/notifications/infrastructure/http/NotificationController.ts
import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, UnauthorizedError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { CreateNotificationUseCase } from "@/modules/notifications/application/usecases/CreateNotificationUseCase";
import type { DeleteNotificationUseCase } from "@/modules/notifications/application/usecases/DeleteNotificationUseCase";
import type { GetNotificationByIdUseCase } from "@/modules/notifications/application/usecases/GetNotificationByIdUseCase";
import type { PaginateNotificationsUseCase } from "@/modules/notifications/application/usecases/PaginateNotificationsUseCase";
import type { RestoreNotificationUseCase } from "@/modules/notifications/application/usecases/RestoreNotificationUseCase";
import type { UpdateNotificationUseCase } from "@/modules/notifications/application/usecases/UpdateNotificationUseCase";
import type {
    WebSocketWhatsAppBroadcastPayload,
    WebSocketWhatsAppGatewayPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationAuthorizationPolicy } from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";
import type { WhatsAppDeliveryLog } from "@/modules/notifications/domain/types/NotificationMetadata";
import {
    createNotificationSchema,
    updateNotificationSchema,
} from "@/modules/notifications/infrastructure/validators/notification.validator";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface NotificationActorContext {
    readonly id: string;
    readonly name: string;
    readonly role: DomainUserRole;
}

export type NotificationSessionActorResolver = (
    request: Request,
) => Promise<NotificationActorContext | null>;

export class WebSocketWhatsAppGateway implements WebSocketWhatsAppGatewayPort {
    private readonly wsUrl: string;
    private readonly secret?: string;
    private readonly timeoutMs: number;

    constructor(wsUrl: string, secret?: string, timeoutMs = 5000) {
        this.wsUrl = wsUrl;
        this.secret = secret;
        this.timeoutMs = timeoutMs;
    }

    async emitWhatsAppNotificationViaWebSocket(
        payload: WebSocketWhatsAppBroadcastPayload,
    ): Promise<readonly WhatsAppDeliveryLog[]> {
        const sentAt = new Date().toISOString();

        return new Promise<readonly WhatsAppDeliveryLog[]>((resolve) => {
            const socket = new WebSocket(this.wsUrl);
            let settled = false;

            const finish = (logs: readonly WhatsAppDeliveryLog[]) => {
                if (settled) {
                    return;
                }
                settled = true;
                clearTimeout(timer);
                resolve(logs);
            };

            const timer = setTimeout(() => {
                try {
                    socket.close();
                } catch {
                    // abaikan error saat menutup socket timeout
                }
                finish(
                    payload.recipients.map((rec) => ({
                        recipientId: rec.recipientId,
                        recipientName: rec.name,
                        recipientRole: rec.role,
                        phone: rec.phone,
                        delivered: false,
                        errorMessage: "Timeout saat mengirim event ke WebSocket.",
                        sentAt,
                    })),
                );
            }, this.timeoutMs);

            socket.addEventListener("open", () => {
                socket.send(
                    JSON.stringify({
                        type: payload.event,
                        secret: this.secret,
                        data: payload,
                    }),
                );
                finish(
                    payload.recipients.map((rec) => ({
                        recipientId: rec.recipientId,
                        recipientName: rec.name,
                        recipientRole: rec.role,
                        phone: rec.phone,
                        delivered: true,
                        providerMessageId: `ws-${payload.notificationId}-${rec.recipientId}`,
                        sentAt,
                    })),
                );
                try {
                    socket.close();
                } catch {
                    // abaikan error saat menutup socket
                }
            });

            socket.addEventListener("error", () => {
                finish(
                    payload.recipients.map((rec) => ({
                        recipientId: rec.recipientId,
                        recipientName: rec.name,
                        recipientRole: rec.role,
                        phone: rec.phone,
                        delivered: false,
                        errorMessage: "Koneksi WebSocket gagal.",
                        sentAt,
                    })),
                );
            });
        });
    }
}

export interface NotificationControllerDeps {
    readonly policy: NotificationAuthorizationPolicy;
    readonly createUseCase: CreateNotificationUseCase;
    readonly getByIdUseCase: GetNotificationByIdUseCase;
    readonly paginateUseCase: PaginateNotificationsUseCase;
    readonly updateUseCase: UpdateNotificationUseCase;
    readonly deleteUseCase: DeleteNotificationUseCase;
    readonly restoreUseCase: RestoreNotificationUseCase;
}

export class NotificationController {
    private readonly deps: NotificationControllerDeps;
    private readonly resolveActor: NotificationSessionActorResolver;

    constructor(
        deps: NotificationControllerDeps,
        resolveActor: NotificationSessionActorResolver,
    ) {
        this.deps = deps;
        this.resolveActor = resolveActor;
    }

    private async requireActor(request: Request): Promise<NotificationActorContext | Response> {
        const actor = await this.resolveActor(request);
        if (!actor) {
            return resultToHttpResponse(err(new UnauthorizedError("Autentikasi diperlukan")));
        }
        return actor;
    }

    private async parseJsonBody(request: Request): Promise<Result<unknown, DomainError>> {
        try {
            const body = await request.json();
            return ok(body);
        } catch {
            return err(
                new DomainError("INVALID_JSON", "Format JSON pada request body tidak valid.", 400),
            );
        }
    }

    public async list(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canRead(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(new DomainError("FORBIDDEN", "Akses ditolak.", 403)),
            );
        }

        const url = new URL(request.url);
        const searchParams = url.searchParams;
        const page = searchParams.get("page") ? Number(searchParams.get("page")) : 1;
        const pageSize = searchParams.get("pageSize") ? Number(searchParams.get("pageSize")) : 10;
        const rawEventType = searchParams.get("eventType");
        const rawStatus = searchParams.get("status");
        const rawTargetRole = searchParams.get("targetRole");

        const eventType =
            rawEventType === "NEW_REGISTRATION" ||
                rawEventType === "SUBMISSION_CHANGED" ||
                rawEventType === "APPROVAL_CHANGED"
                ? rawEventType
                : undefined;

        const status =
            rawStatus === "PENDING" ||
                rawStatus === "SENT_VIA_WS" ||
                rawStatus === "PARTIAL_FAILED" ||
                rawStatus === "FAILED"
                ? rawStatus
                : undefined;

        const targetRole =
            rawTargetRole === "SUPER_ADMIN" || rawTargetRole === "ADMIN_LTMNU"
                ? rawTargetRole
                : undefined;

        const data = await this.deps.paginateUseCase.execute({
            page,
            pageSize,
            search: searchParams.get("search") ?? undefined,
            eventType,
            status,
            targetRole,
            mosqueId: searchParams.get("mosqueId") ?? undefined,
            includeDeleted: searchParams.get("includeDeleted") === "true",
        });

        return resultToHttpResponse(ok(data));
    }

    public async detail(request: Request, id: string): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canRead(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(new DomainError("FORBIDDEN", "Akses ditolak.", 403)),
            );
        }

        const item = await this.deps.getByIdUseCase.execute(id);
        if (!item) {
            return resultToHttpResponse(
                err(new DomainError("NOT_FOUND", "Notifikasi tidak ditemukan.", 404)),
            );
        }

        return resultToHttpResponse(ok(item));
    }

    public async create(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canManage(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(new DomainError("FORBIDDEN", "Akses ditolak.", 403)),
            );
        }

        const bodyResult = await this.parseJsonBody(request);
        if (!bodyResult.ok) {
            return resultToHttpResponse(bodyResult);
        }

        const parsed = createNotificationSchema.safeParse(bodyResult.value);
        if (!parsed.success) {
            return resultToHttpResponse(err(handleZodError(parsed.error)));
        }

        const created = await this.deps.createUseCase.execute(parsed.data);
        return resultToHttpResponse(ok(created), 201);
    }

    public async update(request: Request, id: string): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canManage(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(new DomainError("FORBIDDEN", "Akses ditolak.", 403)),
            );
        }

        const bodyResult = await this.parseJsonBody(request);
        if (!bodyResult.ok) {
            return resultToHttpResponse(bodyResult);
        }

        const parsed = updateNotificationSchema.safeParse(bodyResult.value);
        if (!parsed.success) {
            return resultToHttpResponse(err(handleZodError(parsed.error)));
        }

        const updated = await this.deps.updateUseCase.execute(id, parsed.data);
        if (!updated) {
            return resultToHttpResponse(
                err(new DomainError("NOT_FOUND", "Notifikasi tidak ditemukan.", 404)),
            );
        }

        return resultToHttpResponse(ok(updated));
    }

    public async remove(request: Request, id: string): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canDeleteOrRestore(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "FORBIDDEN",
                        "Hanya Super Admin yang dapat menghapus notifikasi.",
                        403,
                    ),
                ),
            );
        }

        const deleted = await this.deps.deleteUseCase.execute(id);
        if (!deleted) {
            return resultToHttpResponse(
                err(new DomainError("NOT_FOUND", "Notifikasi tidak ditemukan.", 404)),
            );
        }

        return resultToHttpResponse(ok({ deleted: true }));
    }

    public async restore(request: Request, id: string): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        if (!this.deps.policy.canDeleteOrRestore(actorOrResponse.role)) {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "FORBIDDEN",
                        "Hanya Super Admin yang dapat memulihkan notifikasi.",
                        403,
                    ),
                ),
            );
        }

        const restored = await this.deps.restoreUseCase.execute(id);
        if (!restored) {
            return resultToHttpResponse(
                err(new DomainError("NOT_FOUND", "Notifikasi tidak ditemukan.", 404)),
            );
        }

        return resultToHttpResponse(ok({ restored: true }));
    }
}