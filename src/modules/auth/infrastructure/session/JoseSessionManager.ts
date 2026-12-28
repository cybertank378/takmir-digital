import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { UserRole } from "@/libs/enums";
import type { SessionManagerPort } from "@/modules/auth/domain/interfaces/AuthPorts";
import type { SessionPayload } from "@/modules/auth/domain/types/AuthTypes";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";

export const SESSION_COOKIE_NAME = "takmir_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24;

function getSessionSecretKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET wajib dikonfigurasi minimal 32 karakter pada environment.");
  }
  return new TextEncoder().encode(secret);
}

const VALID_USER_ROLES = new Set<string>(Object.values(UserRole));

function isDomainUserRole(value: unknown): value is DomainUserRole {
  return typeof value === "string" && VALID_USER_ROLES.has(value);
}

export class JoseSessionManager implements SessionManagerPort {
  async signSession(payload: SessionPayload): Promise<string> {
    const key = getSessionSecretKey();

    return new SignJWT({
      role: payload.role,
      mosqueId: payload.mosqueId,
      districtCode: payload.districtCode ?? null,
      sessionVersion: payload.sessionVersion,
    })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(payload.userId)
      .setIssuedAt()
      .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
      .sign(key);
  }

  async verifySession(token: string): Promise<SessionPayload | null> {
    try {
      const key = getSessionSecretKey();
      const { payload } = await jwtVerify(token, key, {
        algorithms: ["HS256"],
      });

      if (
        typeof payload.sub !== "string" ||
        !isDomainUserRole(payload.role) ||
        typeof payload.sessionVersion !== "number"
      ) {
        return null;
      }

      const mosqueId = typeof payload.mosqueId === "string" ? payload.mosqueId : null;
      const districtCode = typeof payload.districtCode === "string" ? payload.districtCode : null;

      return {
        userId: payload.sub,
        role: payload.role,
        mosqueId,
        districtCode,
        sessionVersion: payload.sessionVersion,
      };
    } catch {
      return null;
    }
  }

  async setSessionCookie(token: string): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_SECONDS,
    });
  }

  async clearSessionCookie(): Promise<void> {
    const cookieStore = await cookies();
    cookieStore.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }
}
