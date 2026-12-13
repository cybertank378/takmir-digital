import { type NextRequest, NextResponse } from "next/server";
import { UserRole } from "@/libs/enums";
import type { NotificationActorContext } from "@/modules/notifications/infrastructure/http/NotificationController";
import { getAuthenticatedActor } from "@/security/AuthContext";

export type ActorResolutionResult =
  | { readonly ok: true; readonly actor: NotificationActorContext }
  | { readonly ok: false; readonly response: NextResponse };

const VALID_ROLES = new Set<string>(Object.values(UserRole));

function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && VALID_ROLES.has(value);
}

function unauthorizedResponse(message: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message,
      },
    },
    { status: 401 },
  );
}

/**
 * Resolves the authenticated actor strictly via `getAuthenticatedActor()`,
 * guaranteeing PostgreSQL verification of both `AccountStatus.AKTIF` and
 * matching `sessionVersion` (single-session enforcement & full logout).
 */
export async function resolveNotificationActor(
  _request: NextRequest,
): Promise<ActorResolutionResult> {
  const contextActor = await getAuthenticatedActor();
  if (contextActor && isUserRole(contextActor.role)) {
    return {
      ok: true,
      actor: {
        userId: contextActor.userId,
        role: contextActor.role,
      },
    };
  }

  return {
    ok: false,
    response: unauthorizedResponse("Sesi tidak valid atau telah berakhir. Silakan login kembali."),
  };
}
