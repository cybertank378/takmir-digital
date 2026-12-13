import { jwtVerify } from "jose";
import { cookies } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";
import { UserRole } from "@/libs/enums";
import type { NotificationActorContext } from "@/modules/notifications/infrastructure/http/NotificationController";
import { getAuthenticatedActor } from "@/security/AuthContext";
import { getRequestActor } from "@/security/getRequestActor";

export type ActorResolutionResult =
  | { readonly ok: true; readonly actor: NotificationActorContext }
  | { readonly ok: false; readonly response: NextResponse };

const VALID_ROLES = new Set<string>(Object.values(UserRole));
const SESSION_COOKIE_KEYS = ["takmir_session", "session", "auth_token", "access_token"] as const;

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

async function extractSessionToken(request: NextRequest): Promise<string | null> {
  const cookieStore = await cookies();
  for (const key of SESSION_COOKIE_KEYS) {
    const fromStore = cookieStore.get(key)?.value;
    if (typeof fromStore === "string" && fromStore.trim().length > 0) {
      return fromStore.trim();
    }
    const fromReq = request.cookies.get(key)?.value;
    if (typeof fromReq === "string" && fromReq.trim().length > 0) {
      return fromReq.trim();
    }
  }

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    const bearer = authHeader.slice(7).trim();
    return bearer.length > 0 ? bearer : null;
  }

  return null;
}

export async function resolveNotificationActor(
  request: NextRequest,
): Promise<ActorResolutionResult> {
  const headerActor = await getRequestActor(request);
  if (headerActor && isUserRole(headerActor.role)) {
    return {
      ok: true,
      actor: {
        userId: headerActor.userId,
        role: headerActor.role,
      },
    };
  }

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

  const token = await extractSessionToken(request);
  if (!token) {
    return {
      ok: false,
      response: unauthorizedResponse("Sesi tidak ditemukan. Silakan login kembali."),
    };
  }

  const rawSecret = process.env.SESSION_SECRET?.trim() || "";
  if (!rawSecret || rawSecret.length < 32) {
    return {
      ok: false,
      response: unauthorizedResponse("Konfigurasi SESSION_SECRET server belum diatur."),
    };
  }

  try {
    const secretKey = new TextEncoder().encode(rawSecret);
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    const rawUserId =
      typeof payload.userId === "string"
        ? payload.userId
        : typeof payload.id === "string"
          ? payload.id
          : typeof payload.sub === "string"
            ? payload.sub
            : null;

    if (!rawUserId || !isUserRole(payload.role)) {
      return {
        ok: false,
        response: unauthorizedResponse("Payload sesi pengguna tidak valid."),
      };
    }

    return {
      ok: true,
      actor: {
        userId: rawUserId,
        role: payload.role,
      },
    };
  } catch {
    return {
      ok: false,
      response: unauthorizedResponse("Sesi telah kedaluwarsa atau tidak valid."),
    };
  }
}
