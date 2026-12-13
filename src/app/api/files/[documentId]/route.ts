import { type NextRequest, NextResponse } from "next/server";
import { createMosquesController } from "@/app/api/mosques/_factory";
import { createPapanisasiService } from "@/app/api/papanisasi/_factory";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface RouteContext {
  readonly params: Promise<{ readonly documentId: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext): Promise<NextResponse> {
  const actor = await getAuthenticatedActor();
  const { documentId } = await context.params;

  const mosqueResponse = await createMosquesController().downloadDocument(actor, documentId);
  if (mosqueResponse.status !== 404 || !actor) {
    return mosqueResponse;
  }

  // Fallback: layani foto posisi penempatan plang (PapanisasiPhoto) via private streaming dengan proteksi RBAC
  const photoResult = await createPapanisasiService().getPhotoBinary(
    {
      userId: actor.userId,
      role: actor.role,
      name: actor.name,
      mosqueId: actor.mosqueId,
    },
    documentId,
  );

  if (!photoResult.ok) {
    return NextResponse.json(
      { ok: false, code: photoResult.error.code, message: photoResult.error.message },
      { status: photoResult.error.statusCode },
    );
  }

  return new NextResponse(Buffer.from(photoResult.value.bytes), {
    status: 200,
    headers: {
      "Content-Type": photoResult.value.mimeType,
      "Content-Disposition": `inline; filename="${photoResult.value.safeFileName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, max-age=300",
    },
  });
}
