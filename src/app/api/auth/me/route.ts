import type { NextRequest, NextResponse } from "next/server";
import { createAuthController } from "@/app/api/auth/_factory";
import { SESSION_COOKIE_NAME } from "@/modules/auth/infrastructure/session/JoseSessionManager";
import { getAuthenticatedActor } from "@/security/AuthContext";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  const response = createAuthController().me(actor);

  if (!actor && request.cookies.has(SESSION_COOKIE_NAME)) {
    response.cookies.set(SESSION_COOKIE_NAME, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
