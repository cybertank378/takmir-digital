import { timingSafeEqual } from "node:crypto";
import { type NextRequest, NextResponse } from "next/server";
import type { UserRole } from "@/libs/enums";
import {
    AutonomousWorkflowNotifier,
    type WorkflowNotificationPort,
} from "@/modules/notifications/application/dispatchers/AutonomousWorkflowNotifier";
import type { NotificationService } from "@/modules/notifications/application/services/NotificationService";
import type {
    NotificationDomainError,
    NotificationDomainErrorCode,
    NotificationResult,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import {
    canProcessNotificationQueue,
    canSendWorkflowBlast,
    canTriggerWorkflowPhase,
} from "@/modules/notifications/domain/policies/NotificationAuthorizationPolicy";
import { resolveNotificationActor } from "@/modules/notifications/infrastructure/http/resolveNotificationActor";
import {
    createNotificationSchema,
    formatNotificationZodError,
    notificationIdParamSchema,
    paginateNotificationsQuerySchema,
    processQueueBodySchema,
    sendWorkflowStatusBlastBodySchema,
    triggerWorkflowPhaseBodySchema,
    updateNotificationSchema,
} from "@/modules/notifications/infrastructure/validators/notification.validator";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export interface NotificationActorContext {
    readonly userId: string;
    readonly role: UserRole;
}

const ERROR_STATUS_MAP: Record<NotificationDomainErrorCode, number> = {
    VALIDATION_ERROR: 400,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    GATEWAY_ERROR: 502,
};

function mapErrorResponse(error: NotificationDomainError): NextResponse {
    const status = ERROR_STATUS_MAP[error.code] ?? 400;
    return NextResponse.json(
        {
            success: false,
            error: {
                code: error.code,
                message: error.message,
            },
        },
        { status },
    );
}

function unexpectedErrorResponse(error: unknown): NextResponse {
    return NextResponse.json(
        {
            success: false,
            error: {
                code: "INTERNAL_ERROR",
                message: "Terjadi kesalahan internal pada layanan notifikasi.",
            },
        },
        { status: 500 },
    );
}

function mapResultResponse<T>(
    result: NotificationResult<T>,
    successStatus = 200,
): NextResponse {
    if (!result.ok) {
        return mapErrorResponse(result.error);
    }

    return NextResponse.json(
        {
            success: true,
            data: result.value,
        },
        { status: successStatus },
    );
}

async function parseJsonBody(
    request: NextRequest,
): Promise<
    { readonly ok: true; readonly data: unknown } | { readonly ok: false }
> {
    try {
        const data: unknown = await request.json();
        return { ok: true, data };
    } catch {
        return { ok: false };
    }
}

function hasValidCronAuthorization(request: NextRequest): boolean {
    const secret = process.env.CRON_SECRET?.trim();
    if (!secret) return false;
    const authHeader = request.headers.get("authorization")?.trim() ?? "";
    if (!authHeader.startsWith("Bearer ")) return false;
    const provided = authHeader.slice("Bearer ".length).trim();
    const a = Buffer.from(provided);
    const b = Buffer.from(secret);
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
}

export class NotificationController {
    private readonly workflowNotifier: WorkflowNotificationPort;

    constructor(
        private readonly service: NotificationService,
        workflowNotifier?: WorkflowNotificationPort,
    ) {
        this.workflowNotifier =
            workflowNotifier ?? new AutonomousWorkflowNotifier(service);
    }

    async handlePaginate(request: NextRequest): Promise<NextResponse> {
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
        const parsedQuery = paginateNotificationsQuerySchema.safeParse(rawQuery);

        if (!parsedQuery.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedQuery.error),
            });
        }

        try {
            const result = await this.service.paginate({
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
                query: parsedQuery.data,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleCreate(request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        if (!canSendWorkflowBlast(auth.actor.role)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Anda tidak memiliki izin untuk membuat notifikasi baru.",
            });
        }

        const parsedJson = await parseJsonBody(request);
        if (!parsedJson.ok) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: "Format body JSON tidak valid.",
            });
        }

        const parsedBody = createNotificationSchema.safeParse(parsedJson.data);
        if (!parsedBody.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedBody.error),
            });
        }

        try {
            const result = await this.service.create(parsedBody.data);
            return mapResultResponse(result, 201);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleMarkAllAsRead(request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        try {
            const result = await this.service.markAllAsRead(auth.actor.userId);
            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleGetById(id: string, request: NextRequest): Promise<NextResponse> {
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedId = notificationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedId.error),
            });
        }

        try {
            const result = await this.service.getById({
                id: parsedId.data.id,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleUpdate(id: string, request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedId = notificationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedId.error),
            });
        }

        const parsedJson = await parseJsonBody(request);
        if (!parsedJson.ok) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: "Format body JSON tidak valid.",
            });
        }

        const parsedBody = updateNotificationSchema.safeParse(parsedJson.data);
        if (!parsedBody.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedBody.error),
            });
        }

        try {
            const result = await this.service.update({
                id: parsedId.data.id,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
                data: parsedBody.data,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleDelete(id: string, request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedId = notificationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedId.error),
            });
        }

        try {
            const result = await this.service.delete({
                id: parsedId.data.id,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleRestore(id: string, request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedId = notificationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedId.error),
            });
        }

        try {
            const result = await this.service.restore({
                id: parsedId.data.id,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleSendWorkflowBlast(request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedJson = await parseJsonBody(request);
        if (!parsedJson.ok) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: "Format body JSON tidak valid.",
            });
        }

        const parsedBody = sendWorkflowStatusBlastBodySchema.safeParse(
            parsedJson.data,
        );
        if (!parsedBody.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedBody.error),
            });
        }

        try {
            const result = await this.service.sendWorkflowStatusBlast({
                ...parsedBody.data,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleMarkAsRead(id: string, request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedId = notificationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedId.error),
            });
        }

        try {
            const result = await this.service.update({
                id: parsedId.data.id,
                actorId: auth.actor.userId,
                actorRole: auth.actor.role,
                data: { isRead: true },
            });

            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleTriggerWorkflowPhase(request: NextRequest): Promise<NextResponse> {
        if (!isAllowedMutationOrigin(request)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message: "Origin tidak diizinkan.",
            });
        }
        const auth = await resolveNotificationActor(request);
        if (!auth.ok) return auth.response;

        const parsedJson = await parseJsonBody(request);
        if (!parsedJson.ok) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: "Format body JSON tidak valid.",
            });
        }

        const parsedBody = triggerWorkflowPhaseBodySchema.safeParse(parsedJson.data);
        if (!parsedBody.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedBody.error),
            });
        }

        if (!canTriggerWorkflowPhase(auth.actor.role, parsedBody.data.phase)) {
            return mapErrorResponse({
                code: "FORBIDDEN",
                message:
                    "Peran akun Anda tidak diizinkan memicu fase notifikasi tersebut.",
            });
        }

        if (!this.workflowNotifier.triggerPhaseEvent) {
            return unexpectedErrorResponse(new Error("Workflow phase handler tidak tersedia."));
        }

        try {
            const summary = await this.workflowNotifier.triggerPhaseEvent(
                {
                    userId: auth.actor.userId,
                    role: auth.actor.role,
                },
                parsedBody.data,
            );

            return NextResponse.json(
                {
                    success: true,
                    data: summary,
                },
                { status: 202 },
            );
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }

    async handleGetQueueStats(request: NextRequest): Promise<NextResponse> {
        if (!hasValidCronAuthorization(request)) {
            const auth = await resolveNotificationActor(request);
            if (!auth.ok) return auth.response;
            if (!canProcessNotificationQueue(auth.actor.role)) {
                return mapErrorResponse({
                    code: "FORBIDDEN",
                    message: "Hanya Super Admin yang dapat melihat statistik antrean WAHA.",
                });
            }
        }

        return NextResponse.json(
            {
                success: true,
                data: this.service.getWhatsAppQueueStats(),
            },
            { status: 200 },
        );
    }

    async handleProcessQueue(request: NextRequest): Promise<NextResponse> {
        const isCronAuthorized = hasValidCronAuthorization(request);
        if (!isCronAuthorized) {
            if (!isAllowedMutationOrigin(request)) {
                return mapErrorResponse({
                    code: "FORBIDDEN",
                    message: "Origin tidak diizinkan.",
                });
            }
            const auth = await resolveNotificationActor(request);
            if (!auth.ok) return auth.response;
            if (!canProcessNotificationQueue(auth.actor.role)) {
                return mapErrorResponse({
                    code: "FORBIDDEN",
                    message: "Hanya Super Admin yang dapat memproses antrean WAHA.",
                });
            }
        }

        let rawBody: unknown = {};
        try {
            const text = await request.text();
            if (text.trim().length > 0) {
                rawBody = JSON.parse(text);
            }
        } catch {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: "Format body JSON tidak valid.",
            });
        }

        const parsedBody = processQueueBodySchema.safeParse(rawBody);
        if (!parsedBody.success) {
            return mapErrorResponse({
                code: "VALIDATION_ERROR",
                message: formatNotificationZodError(parsedBody.error),
            });
        }

        try {
            const result = await this.service.processWhatsAppQueue(
                parsedBody.data.limit,
            );
            return mapResultResponse(result, 200);
        } catch (error) {
            return unexpectedErrorResponse(error);
        }
    }
}