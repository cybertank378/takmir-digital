"use client";

import { useEffect } from "react";
import { notifyNotificationsChanged } from "@/sections/notifications/utils/notificationHelpers";

const WORKFLOW_MUTATION_PREFIXES = [
    "/api/mosques",
    "/api/verifications",
    "/api/approvals",
    "/api/publications",
    "/api/papanisasi",
    "/api/users",
    "/api/facilities",
    "/api/branding",
    "/api/auth/register",
] as const;

const MUTATION_METHODS = new Set(["POST", "PATCH", "PUT", "DELETE"]);

function isWorkflowMutation(
    input: RequestInfo | URL,
    init?: RequestInit,
): boolean {
    const method = (
        init?.method ?? (input instanceof Request ? input.method : "GET")
    ).toUpperCase();

    if (!MUTATION_METHODS.has(method)) {
        return false;
    }

    const rawUrl =
        typeof input === "string"
            ? input
            : input instanceof URL
                ? input.pathname
                : input.url;

    return WORKFLOW_MUTATION_PREFIXES.some((prefix) => rawUrl.includes(prefix));
}

export function useNotificationAutoSync(): void {
    useEffect(() => {
        if (typeof window === "undefined" || typeof window.fetch !== "function") {
            return;
        }

        const originalFetch = window.fetch.bind(window);

        const patchedFetch: typeof window.fetch = async (input, init) => {
            const response = await originalFetch(input, init);

            if (response.ok && isWorkflowMutation(input, init)) {
                notifyNotificationsChanged();
            }

            return response;
        };

        window.fetch = patchedFetch;

        return () => {
            if (window.fetch === patchedFetch) {
                window.fetch = originalFetch;
            }
        };
    }, []);
}