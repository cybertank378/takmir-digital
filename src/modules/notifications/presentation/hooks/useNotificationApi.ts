// src/modules/notifications/presentation/hooks/useNotificationApi.ts
"use client";

import { useCallback, useState } from "react";
import type {
    CreateNotificationRequestDTO,
    PaginateNotificationsQueryDTO,
    UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type {
    NotificationResponseDTO,
    PaginatedNotificationsResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";

interface ApiEnvelope<T> {
    readonly ok?: boolean;
    readonly data?: T;
    readonly message?: string;
    readonly error?: {
        readonly message?: string;
    };
}

function extractErrorMessage<T>(payload: ApiEnvelope<T> | null, status: number): string {
    return (
        payload?.error?.message ||
        payload?.message ||
        `Permintaan notifikasi gagal (HTTP ${status}).`
    );
}

async function requestNotificationJson<T>(input: string, init?: RequestInit): Promise<T> {
    const response = await fetch(input, {
        credentials: "include",
        ...init,
    });

    const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
    if (!response.ok || payload?.ok === false) {
        throw new Error(extractErrorMessage(payload, response.status));
    }

    if (payload?.data === undefined) {
        throw new Error("Respons data notifikasi tidak ditemukan.");
    }

    return payload.data;
}

export function useNotificationApi() {
    const [items, setItems] = useState<readonly NotificationResponseDTO[]>([]);
    const [loading, setLoading] = useState(false);
    const [dispatching, setDispatching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchNotifications = useCallback(
        async (
            query: PaginateNotificationsQueryDTO = {},
        ): Promise<PaginatedNotificationsResponseDTO | null> => {
            setLoading(true);
            setError(null);
            try {
                const params = new URLSearchParams();
                if (query.page) params.set("page", String(query.page));
                if (query.pageSize) params.set("pageSize", String(query.pageSize));
                if (query.search) params.set("search", query.search);
                if (query.eventType) params.set("eventType", query.eventType);
                if (query.status) params.set("status", query.status);
                if (query.targetRole) params.set("targetRole", query.targetRole);
                if (query.mosqueId) params.set("mosqueId", query.mosqueId);
                if (query.includeDeleted) params.set("includeDeleted", "true");

                const queryString = params.toString();
                const result = await requestNotificationJson<PaginatedNotificationsResponseDTO>(
                    queryString ? `/api/notifications?${queryString}` : "/api/notifications",
                    { method: "GET", cache: "no-store" },
                );
                setItems(result.items);
                return result;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal memuat notifikasi.");
                return null;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    const getNotificationById = useCallback(
        async (id: string): Promise<NotificationResponseDTO | null> => {
            setLoading(true);
            setError(null);
            try {
                return await requestNotificationJson<NotificationResponseDTO>(
                    `/api/notifications/${encodeURIComponent(id)}`,
                    { method: "GET", cache: "no-store" },
                );
            } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal mengambil detail notifikasi.");
                return null;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    const dispatchWhatsAppNotification = useCallback(
        async (input: CreateNotificationRequestDTO): Promise<NotificationResponseDTO | null> => {
            setDispatching(true);
            setError(null);
            try {
                const created = await requestNotificationJson<NotificationResponseDTO>(
                    "/api/notifications",
                    {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(input),
                    },
                );
                setItems((prev) => [created, ...prev]);
                return created;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal mengirim notifikasi WhatsApp.");
                return null;
            } finally {
                setDispatching(false);
            }
        },
        [],
    );

    const updateNotification = useCallback(
        async (
            id: string,
            input: UpdateNotificationRequestDTO,
        ): Promise<NotificationResponseDTO | null> => {
            setLoading(true);
            setError(null);
            try {
                const updated = await requestNotificationJson<NotificationResponseDTO>(
                    `/api/notifications/${encodeURIComponent(id)}`,
                    {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(input),
                    },
                );
                setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
                return updated;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal memperbarui notifikasi.");
                return null;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    const deleteNotification = useCallback(async (id: string): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            await requestNotificationJson<{ readonly deleted: boolean }>(
                `/api/notifications/${encodeURIComponent(id)}`,
                { method: "DELETE" },
            );
            setItems((prev) => prev.filter((item) => item.id !== id));
            return true;
        } catch (err) {
            setError(err instanceof Error ? err.message : "Gagal menghapus notifikasi.");
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    const restoreNotification = useCallback(
        async (id: string): Promise<boolean> => {
            setLoading(true);
            setError(null);
            try {
                await requestNotificationJson<{ readonly restored: boolean }>(
                    `/api/notifications/${encodeURIComponent(id)}/restore`,
                    { method: "POST" },
                );
                const restoredItem = await requestNotificationJson<NotificationResponseDTO>(
                    `/api/notifications/${encodeURIComponent(id)}`,
                    { method: "GET", cache: "no-store" },
                ).catch(() => null);
                if (restoredItem) {
                    setItems((prev) => [restoredItem, ...prev.filter((item) => item.id !== id)]);
                }
                return true;
            } catch (err) {
                setError(err instanceof Error ? err.message : "Gagal memulihkan notifikasi.");
                return false;
            } finally {
                setLoading(false);
            }
        },
        [],
    );

    return {
        items,
        loading,
        dispatching,
        error,
        fetchNotifications,
        getNotificationById,
        dispatchWhatsAppNotification,
        updateNotification,
        deleteNotification,
        restoreNotification,
    };
}