import { type NextRequest, NextResponse } from "next/server";
import { createAuthController } from "@/app/api/auth/_factory";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isAllowedMutationOrigin(request)) {
    return NextResponse.json(
      { ok: false, code: "FORBIDDEN", message: "Origin tidak diizinkan." },
      { status: 403 },
    );
  }
  return createAuthController().forgotPassword(request);
}
