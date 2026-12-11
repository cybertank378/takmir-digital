"use client";

import { useEffect, useRef, useState } from "react";
import type {
    NotificationEventType,
    NotificationTargetRole,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type { WhatsAppDeliveryLog } from "@/modules/notifications/domain/types/NotificationMetadata";

export interface IncomingWhatsAppNotificationEvent {
    readonly type: "notification:whatsapp:result";
    readonly notificationId?: string;
    readonly code?: string;
    readonly eventType?: NotificationEventType;
    readonly targetRoles?: readonly NotificationTargetRole[];
    readonly deliveries?: readonly WhatsAppDeliveryLog[];
    readonly timestamp: string;
}

export interface UseNotificationSocketOptions {
    readonly wsUrl: string;
    readonly enabled?: boolean;
    readonly onEvent?: (event: IncomingWhatsAppNotificationEvent) => void;
}

export function useNotificationSocket({
    wsUrl,
    enabled = true,
    onEvent,
}: UseNotificationSocketOptions) {
    const [connected, setConnected] = useState(false);
    const [lastEvent, setLastEvent] = useState<IncomingWhatsAppNotificationEvent | null>(null);
    const onEventRef = useRef(onEvent);

    useEffect(() => {
        onEventRef.current = onEvent;
    }, [onEvent]);

    useEffect(() => {
        if (!enabled || !wsUrl) {
            setConnected(false);
            return;
        }

        let isDisposed = false;
        let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
        let socket: WebSocket | null = null;

        const connect = () => {
            if (isDisposed) {
                return;
            }

            const ws = new WebSocket(wsUrl);
            socket = ws;

            ws.addEventListener("open", () => {
                if (!isDisposed) {
                    setConnected(true);
                }
            });

            ws.addEventListener("message", (event) => {
                if (isDisposed) {
                    return;
                }
                try {
                    const parsed = JSON.parse(String(event.data)) as IncomingWhatsAppNotificationEvent;
                    if (parsed?.type === "notification:whatsapp:result") {
                        setLastEvent(parsed);
                        onEventRef.current?.(parsed);
                    }
                } catch {
                    // abaikan pesan non-JSON
                }
            });

            ws.addEventListener("close", () => {
                if (!isDisposed) {
                    setConnected(false);
                    reconnectTimer = setTimeout(connect, 3000);
                }
            });

            ws.addEventListener("error", () => {
                if (!isDisposed) {
                    setConnected(false);
                }
            });
        };

        connect();

        return () => {
            isDisposed = true;
            if (reconnectTimer) {
                clearTimeout(reconnectTimer);
            }
            try {
                socket?.close();
            } catch {
                // abaikan error saat cleanup
            }
        };
    }, [wsUrl, enabled]);

    return {
        connected,
        lastEvent,
    };
}