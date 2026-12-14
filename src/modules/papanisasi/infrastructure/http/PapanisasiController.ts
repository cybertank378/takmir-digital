import { type NextRequest, NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { ForbiddenError, UnauthorizedError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { PapanisasiService } from "@/modules/papanisasi/application/services/PapanisasiService";
import type { UploadedPapanisasiPhotoDTO } from "@/modules/papanisasi/domain/dto/PapanisasiRequestDTO";
import type { PapanisasiActor } from "@/modules/papanisasi/domain/types/PapanisasiMetadata";
import {
  createPapanisasiFieldsSchema,
  paginatePapanisasisQuerySchema,
  papanisasiIdParamSchema,
  reviewPapanisasiBodySchema,
} from "@/modules/papanisasi/infrastructure/validators/papanisasi.validator";
import { isAllowedMutationOrigin } from "@/security/csrfOriginCheck";

export type PapanisasiActorResolver = (request: NextRequest) => Promise<PapanisasiActor | null>;

function extractUploadedFiles(formData: FormData): File[] {
  const candidates = [...formData.getAll("files"), ...formData.getAll("file")];
  return candidates.filter((item): item is File => item instanceof File && item.size > 0);
}

export class PapanisasiController {
  constructor(
    private readonly service: PapanisasiService,
    private readonly resolveActor: PapanisasiActorResolver,
  ) {}

  async handleList(request: NextRequest): Promise<NextResponse> {
    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    const rawQuery = Object.fromEntries(request.nextUrl.searchParams.entries());
    const parsed = paginatePapanisasisQuerySchema.safeParse(rawQuery);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.service.listRequests(actor, parsed.data);
    return resultToHttpResponse(result, 200);
  }

  async handleCreate(request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return resultToHttpResponse(err(new ForbiddenError("Origin tidak diizinkan.")));
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      return NextResponse.json(
        {
          ok: false,
          code: "VALIDATION_ERROR",
          message: "Body pengajuan papanisasi harus berupa multipart/form-data.",
        },
        { status: 400 },
      );
    }

    const parsedFields = createPapanisasiFieldsSchema.safeParse({
      mosqueId: String(formData.get("mosqueId") ?? ""),
      positionDescription: String(formData.get("positionDescription") ?? ""),
    });
    if (!parsedFields.success) {
      return resultToHttpResponse(err(handleZodError(parsedFields.error)));
    }

    const rawFiles = extractUploadedFiles(formData);
    const files: UploadedPapanisasiPhotoDTO[] = [];
    for (const file of rawFiles) {
      const arrayBuffer = await file.arrayBuffer();
      files.push({
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        buffer: Buffer.from(arrayBuffer),
      });
    }

    const result = await this.service.submitRequest(
      actor,
      {
        mosqueId: parsedFields.data.mosqueId,
        positionDescription: parsedFields.data.positionDescription,
        files,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );

    return resultToHttpResponse(result, 201);
  }

  async handleGetById(id: string, request: NextRequest): Promise<NextResponse> {
    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    const parsedId = papanisasiIdParamSchema.safeParse({ id });
    if (!parsedId.success) {
      return resultToHttpResponse(err(handleZodError(parsedId.error)));
    }

    const result = await this.service.getRequestDetail(actor, parsedId.data.id);
    return resultToHttpResponse(result, 200);
  }

  async handleReview(id: string, request: NextRequest): Promise<NextResponse> {
    if (!isAllowedMutationOrigin(request)) {
      return resultToHttpResponse(err(new ForbiddenError("Origin tidak diizinkan.")));
    }

    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    const parsedId = papanisasiIdParamSchema.safeParse({ id });
    if (!parsedId.success) {
      return resultToHttpResponse(err(handleZodError(parsedId.error)));
    }

    const body: unknown = await request.json().catch(() => null);
    const parsedBody = reviewPapanisasiBodySchema.safeParse(body);
    if (!parsedBody.success) {
      return resultToHttpResponse(err(handleZodError(parsedBody.error)));
    }

    const result = await this.service.reviewRequest(
      actor,
      {
        papanisasiRequestId: parsedId.data.id,
        decision: parsedBody.data.decision,
        reviewNotes: parsedBody.data.reviewNotes,
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );

    return resultToHttpResponse(result, 200);
  }

  async handleGetPhoto(id: string, request: NextRequest): Promise<NextResponse> {
    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    const photoResult = await this.service.getPhotoBinary(actor, id);
    if (!photoResult.ok) {
      return resultToHttpResponse(photoResult);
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
}
