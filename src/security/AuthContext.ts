import { cookies } from "next/headers";
import { AccountStatus } from "@/libs/enums";
import {
  JoseSessionManager,
  SESSION_COOKIE_NAME,
} from "@/modules/auth/infrastructure/session/JoseSessionManager";
import { PrismaUserRepository } from "@/modules/users/infrastructure/repo/PrismaUserRepository";
import type { AuthenticatedActor } from "@/security/Permissions";

const sessionManager = new JoseSessionManager();

/**
 * Resolves and validates the authenticated actor from the HttpOnly session cookie,
 * verifying both active account status and matching `sessionVersion` in PostgreSQL.
 */
export async function getAuthenticatedActor(): Promise<AuthenticatedActor | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) {
    return null;
  }

  const payload = await sessionManager.verifySession(rawToken);
  if (!payload) {
    return null;
  }

  const user = await new PrismaUserRepository().findSessionAuthById(payload.userId);

  if (user?.status !== AccountStatus.AKTIF || user.sessionVersion !== payload.sessionVersion) {
    return null;
  }

  return {
    userId: user.id,
    role: user.role,
    mosqueId: user.mosqueId,
    districtCode: user.districtCode ?? null,
    districtName: user.district?.name ?? null,
    sessionVersion: user.sessionVersion,
    name: user.name,
    email: user.email,
    avatar: user.avatar,
  };
}
