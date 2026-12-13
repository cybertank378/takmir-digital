"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
    AccountStatus,
    BrandingRequestStatus,
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@/libs/enums";
import type {
    CreateNotificationRequestDTO,
    TriggerWorkflowPhaseEventRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type {
    NotificationResponseDTO,
    PaginatedNotificationsResponseDTO,
    WorkflowPhaseDispatchSummaryDTO,
    WorkflowStatusBlastResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";

export interface NotificationApiError {
    readonly code: string;
    readonly message: string;
}

export type NotificationApiActionResult<T> =
    | { readonly ok: true; readonly data: T }
    | { readonly ok: false; readonly error: NotificationApiError };

export interface FetchNotificationsParams {
    readonly page?: number;
    readonly limit?: number;
    readonly userId?: string;
    readonly roleTarget?: UserRole;
    readonly mosqueId?: string;
    readonly referenceId?: string;
    readonly category?: NotificationCategory;
    readonly channel?: NotificationChannel;
    readonly isRead?: boolean;
    readonly waStatus?: NotificationDeliveryStatus;
    readonly stateCode?: string;
    readonly includeDeleted?: boolean;
    readonly search?: string;
    readonly includeUser?: boolean;
    readonly includeMosque?: boolean;
}

export interface UpdateNotificationPayload {
    readonly isRead?: boolean;
    readonly readAt?: string | null;
    readonly waStatus?: NotificationDeliveryStatus;
    readonly waMessageId?: string | null;
    readonly waError?: string | null;
}

export interface SendWorkflowBlastPayload {
    readonly category: NotificationCategory;
    readonly channel?: NotificationChannel;
    readonly mosqueId?: string;
    readonly mosqueName?: string;
    readonly ltmnuCode?: string;
    readonly verificationStatus?: VerificationStatus;
    readonly publicationStatus?: PublicationStatus;
    readonly accountStatus?: AccountStatus;
    readonly brandingStatus?: BrandingRequestStatus;
    readonly targetRoles?: readonly UserRole[];
    readonly notes?: string;
}

export interface NotificationPaginationMeta {
    readonly total: number;
    readonly page: number;
    readonly limit: number;
    readonly totalPages: number;
}

export interface UseNotificationApiOptions {
    readonly baseUrl?: string;
}

const DEFAULT_BASE_URL = "/api/notifications";

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function buildQueryString(params?: FetchNotificationsParams): string {
    if (!params) {
        return "";
    }

    const searchParams = new URLSearchParams();

    if (params.page !== undefined) searchParams.set("page", String(params.page));
    if (params.limit !== undefined) searchParams.set("limit", String(params.limit));
    if (params.userId) searchParams.set("userId", params.userId);
    if (params.roleTarget) searchParams.set("roleTarget", params.roleTarget);
    if (params.mosqueId) searchParams.set("mosqueId", params.mosqueId);
    if (params.referenceId) searchParams.set("referenceId", params.referenceId);
    if (params.category) searchParams.set("category", params.category);
    if (params.channel) searchParams.set("channel", params.channel);
    if (typeof params.isRead === "boolean") {
        searchParams.set("isRead", String(params.isRead));
    }
    if (params.waStatus) searchParams.set("waStatus", params.waStatus);
    if (params.stateCode) searchParams.set("stateCode", params.stateCode);
    if (typeof params.includeDeleted === "boolean") {
        searchParams.set("includeDeleted", String(params.includeDeleted));
    }
    if (params.search && params.search.trim().length > 0) {
        searchParams.set("search", params.search.trim());
    }
    if (typeof params.includeUser === "boolean") {
        searchParams.set("includeUser", String(params.includeUser));
    }
    if (typeof params.includeMosque === "boolean") {
        searchParams.set("includeMosque", String(params.includeMosque));
    }

    const serialized = searchParams.toString();
    return serialized ? `?${serialized}` : "";
}

async function parseApiEnvelope<T>(
    response: Response,
): Promise<NotificationApiActionResult<T>> {
    let payload: unknown = null;
    try {
        payload = await response.json();
    } catch {
        return {
            ok: false,
            error: {
                code: "INVALID_RESPONSE",
                message: `Respons server tidak valid (HTTP ${response.status}).`,
            },
        };
    }

    if (isPlainObject(payload) && payload.success === true && "data" in payload) {
        return {
            ok: true,
            data: payload.data as T,
        };
    }

    if (isPlainObject(payload) && isPlainObject(payload.error)) {
        const code =
            typeof payload.error.code === "string"
                ? payload.error.code
                : `HTTP_${response.status}`;
        const message =
            typeof payload.error.message === "string"
                ? payload.error.message
                : `Permintaan gagal (HTTP ${response.status}).`;

        return {
            ok: false,
            error: { code, message },
        };
    }

    return {
        ok: false,
        error: {
            code: `HTTP_${response.status}`,
            message: `Permintaan gagal (HTTP ${response.status}).`,
        },
    };
}

function toNetworkError(error: unknown): NotificationApiError {
    return {
        code: "NETWORK_ERROR",
        message:
            error instanceof Error
                ? error.message
                : "Gagal terhubung ke server notifikasi.",
    };
}

export function useNotificationApi(options: UseNotificationApiOptions = {}) {
    const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");

    const [notifications, setNotifications] = useState<
        readonly NotificationResponseDTO[]
    >([]);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [pagination, setPagination] = useState<NotificationPaginationMeta>({
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 0,
    });
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [error, setError] = useState<NotificationApiError | null>(null);

    const fetchAbortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        return () => {
            fetchAbortControllerRef.current?.abort();
        };
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    const fetchNotifications = useCallback(
        async (
            params?: FetchNotificationsParams,
        ): Promise<NotificationApiActionResult<PaginatedNotificationsResponseDTO>> => {
            fetchAbortControllerRef.current?.abort();
            const controller = new AbortController();
            fetchAbortControllerRef.current = controller;

            setIsLoading(true);
            setError(null);

            try {
                const query = buildQueryString(params);
                const response = await fetch(`${baseUrl}${query}`, {
                    method: "GET",
                    credentials: "include",
                    signal: controller.signal,
                });

                const parsed =
                    await parseApiEnvelope<PaginatedNotificationsResponseDTO>(response);

                if (!parsed.ok) {
                    setError(parsed.error);
                    return parsed;
                }

                setNotifications(parsed.data.items);
                setUnreadCount(parsed.data.unreadCount);
                setPagination({
                    total: parsed.data.total,
                    page: parsed.data.page,
                    limit: parsed.data.limit,
                    totalPages: parsed.data.totalPages,
                });

                return parsed;
            } catch (err: unknown) {
                if (err instanceof Error && err.name === "AbortError") {
                    return {
                        ok: false,
                        error: {
                            code: "ABORTED",
                            message: "Permintaan dibatalkan.",
                        },
                    };
                }

                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                if (fetchAbortControllerRef.current === controller) {
                    setIsLoading(false);
                }
            }
        },
        [baseUrl],
    );

    const getNotificationById = useCallback(
        async (
            id: string,
        ): Promise<NotificationApiActionResult<NotificationResponseDTO>> => {
            setIsLoading(true);
            setError(null);

            try {
                const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
                    method: "GET",
                    credentials: "include",
                });

                const parsed = await parseApiEnvelope<NotificationResponseDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                }
                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsLoading(false);
            }
        },
        [baseUrl],
    );

    const createNotification = useCallback(
        async (
            payload: CreateNotificationRequestDTO,
        ): Promise<NotificationApiActionResult<NotificationResponseDTO>> => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(baseUrl, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                const parsed = await parseApiEnvelope<NotificationResponseDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                    return parsed;
                }

                setNotifications((prev) => [parsed.data, ...prev]);
                if (!parsed.data.isRead) {
                    setUnreadCount((prev) => prev + 1);
                }
                setPagination((prev) => ({
                    ...prev,
                    total: prev.total + 1,
                }));

                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    const updateNotification = useCallback(
        async (
            id: string,
            payload: UpdateNotificationPayload,
        ): Promise<NotificationApiActionResult<NotificationResponseDTO>> => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
                    method: "PATCH",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                const parsed = await parseApiEnvelope<NotificationResponseDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                    return parsed;
                }

                setNotifications((prev) => {
                    const existing = prev.find((item) => item.id === id);
                    if (existing && !existing.isRead && parsed.data.isRead) {
                        setUnreadCount((count) => Math.max(0, count - 1));
                    } else if (existing && existing.isRead && !parsed.data.isRead) {
                        setUnreadCount((count) => count + 1);
                    }

                    return prev.map((item) => (item.id === id ? parsed.data : item));
                });

                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    const markAsRead = useCallback(
        async (
            id: string,
        ): Promise<NotificationApiActionResult<NotificationResponseDTO>> => {
            return updateNotification(id, { isRead: true });
        },
        [updateNotification],
    );

    const markAllAsRead = useCallback(async (): Promise<
        NotificationApiActionResult<{ readonly updatedCount: number }>
    > => {
        setIsSubmitting(true);
        setError(null);

        try {
            const response = await fetch(baseUrl, {
                method: "PATCH",
                credentials: "include",
            });

            const parsed = await parseApiEnvelope<{ readonly updatedCount: number }>(
                response,
            );
            if (!parsed.ok) {
                setError(parsed.error);
                return parsed;
            }

            const nowIso = new Date().toISOString();
            setNotifications((prev) =>
                prev.map((item) =>
                    item.isRead ? item : { ...item, isRead: true, readAt: nowIso },
                ),
            );
            setUnreadCount(0);

            return parsed;
        } catch (err: unknown) {
            const networkError = toNetworkError(err);
            setError(networkError);
            return { ok: false, error: networkError };
        } finally {
            setIsSubmitting(false);
        }
    }, [baseUrl]);

    const deleteNotification = useCallback(
        async (
            id: string,
        ): Promise<
            NotificationApiActionResult<{ readonly id: string; readonly deleted: true }>
        > => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(`${baseUrl}/${encodeURIComponent(id)}`, {
                    method: "DELETE",
                    credentials: "include",
                });

                const parsed = await parseApiEnvelope<{
                    readonly id: string;
                    readonly deleted: true;
                }>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                    return parsed;
                }

                setNotifications((prev) => {
                    const target = prev.find((item) => item.id === id);
                    if (target && !target.isRead) {
                        setUnreadCount((count) => Math.max(0, count - 1));
                    }
                    return prev.filter((item) => item.id !== id);
                });
                setPagination((prev) => ({
                    ...prev,
                    total: Math.max(0, prev.total - 1),
                }));

                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    const restoreNotification = useCallback(
        async (
            id: string,
        ): Promise<NotificationApiActionResult<NotificationResponseDTO>> => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(
                    `${baseUrl}/${encodeURIComponent(id)}/restore`,
                    {
                        method: "POST",
                        credentials: "include",
                    },
                );

                const parsed = await parseApiEnvelope<NotificationResponseDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                    return parsed;
                }

                setNotifications((prev) => {
                    const exists = prev.some((item) => item.id === id);
                    if (exists) {
                        return prev.map((item) => (item.id === id ? parsed.data : item));
                    }
                    return [parsed.data, ...prev];
                });

                if (!parsed.data.isRead) {
                    setUnreadCount((count) => count + 1);
                }
                setPagination((prev) => ({
                    ...prev,
                    total: prev.total + 1,
                }));

                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    const sendWorkflowStatusBlast = useCallback(
        async (
            payload: SendWorkflowBlastPayload,
        ): Promise<NotificationApiActionResult<WorkflowStatusBlastResponseDTO>> => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(`${baseUrl}/wa-blast`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                const parsed =
                    await parseApiEnvelope<WorkflowStatusBlastResponseDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                }
                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    const triggerWorkflowPhaseEvent = useCallback(
        async (
            payload: TriggerWorkflowPhaseEventRequestDTO,
        ): Promise<NotificationApiActionResult<WorkflowPhaseDispatchSummaryDTO>> => {
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch(`${baseUrl}/workflow-event`, {
                    method: "POST",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                const parsed =
                    await parseApiEnvelope<WorkflowPhaseDispatchSummaryDTO>(response);
                if (!parsed.ok) {
                    setError(parsed.error);
                }
                return parsed;
            } catch (err: unknown) {
                const networkError = toNetworkError(err);
                setError(networkError);
                return { ok: false, error: networkError };
            } finally {
                setIsSubmitting(false);
            }
        },
        [baseUrl],
    );

    return {
        notifications,
        unreadCount,
        pagination,
        isLoading,
        isSubmitting,
        error,
        clearError,
        fetchNotifications,
        getNotificationById,
        createNotification,
        updateNotification,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        restoreNotification,
        sendWorkflowStatusBlast,
        triggerWorkflowPhaseEvent,
    };
}