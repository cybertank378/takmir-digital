import type { NextRequest } from "next/server";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export interface RequestActor {
    readonly userId: string;
    readonly role: DomainUserRole;
    readonly mosqueId: string | null;
    readonly sessionVersion: number;
    readonly name: string;
    readonly email: string;
}

function isNonEmptyString(value: unknown): value is string {
    return typeof value === "string" && value.trim().length > 0;
}

export async function getRequestActor(request: NextRequest): Promise<RequestActor | null> {
    const rawJson = request.headers.get("x-authenticated-actor");
    if (!rawJson) {
        return null;
    }

    try {
        const parsed = JSON.parse(rawJson) as {
            userId?: unknown;
            role?: unknown;
            mosqueId?: unknown;
            sessionVersion?: unknown;
            name?: unknown;
            email?: unknown;
        };

        if (
            !isNonEmptyString(parsed.userId) ||
            !isNonEmptyString(parsed.role) ||
            !isNonEmptyString(parsed.name) ||
            !isNonEmptyString(parsed.email)
        ) {
            return null;
        }

        return {
            userId: parsed.userId,
            role: parsed.role as DomainUserRole,
            mosqueId: isNonEmptyString(parsed.mosqueId) ? parsed.mosqueId : null,
            sessionVersion:
                typeof parsed.sessionVersion === "number" && Number.isFinite(parsed.sessionVersion)
                    ? parsed.sessionVersion
                    : 1,
            name: parsed.name,
            email: parsed.email,
        };
    } catch {
        return null;
    }
}