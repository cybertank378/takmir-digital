import { NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { handleZodError } from "@/core/errors/handleZodError";
import { ValidationError } from "@/core/errors/ValidationError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { DownloadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/DownloadMosqueDocumentUseCase";
import type { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import type { GetPengurusDashboardUseCase } from "@/modules/mosques/application/usecases/GetPengurusDashboardUseCase";
import type { RequestMosquePublicationUseCase } from "@/modules/mosques/application/usecases/RequestMosquePublicationUseCase";
import type { SaveMosqueProfileStepUseCase } from "@/modules/mosques/application/usecases/SaveMosqueProfileStepUseCase";
import type { SubmitMosqueForVerificationUseCase } from "@/modules/mosques/application/usecases/SubmitMosqueForVerificationUseCase";
import type { UploadMosqueDocumentUseCase } from "@/modules/mosques/application/usecases/UploadMosqueDocumentUseCase";
import {
  documentCategorySchema,
  saveMosqueStepSchema,
} from "@/modules/mosques/infrastructure/validators/mosques.validator";
import type { AuthenticatedActor } from "@/security/Permissions";

export class MosquesController {
  constructor(
    private readonly getDashboardUseCase: GetPengurusDashboardUseCase,
    private readonly getProfileUseCase: GetMosqueProfileUseCase,
    private readonly saveStepUseCase: SaveMosqueProfileStepUseCase,
    private readonly uploadDocumentUseCase: UploadMosqueDocumentUseCase,
    private readonly submitVerificationUseCase: SubmitMosqueForVerificationUseCase,
    private readonly downloadDocumentUseCase: DownloadMosqueDocumentUseCase,
    private readonly requestPublicationUseCase: RequestMosquePublicationUseCase,
  ) {}

  async dashboard(actor: AuthenticatedActor | null) {
    const result = await this.getDashboardUseCase.execute(actor);
    return resultToHttpResponse(result, 200);
  }

  async getProfile(actor: AuthenticatedActor | null, mosqueId: string) {
    const result = await this.getProfileUseCase.execute(actor, mosqueId);
    return resultToHttpResponse(result, 200);
  }

  async saveProfileStep(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const body: unknown = await request.json().catch(() => null);
    const parsed = saveMosqueStepSchema.safeParse(body);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.saveStepUseCase.execute(actor, mosqueId, parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async uploadDocument(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const formData = await request.formData().catch(() => null);
    if (!formData) {
      return resultToHttpResponse(
        err(new ValidationError("Body multipart/form-data tidak valid.")),
      );
    }

    const rawCategory = formData.get("category");
    const parsedCategory = documentCategorySchema.safeParse(rawCategory);
    if (!parsedCategory.success) {
      return resultToHttpResponse(err(handleZodError(parsedCategory.error)));
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      return resultToHttpResponse(
        err(
          new ValidationError("File wajib dipilih untuk diunggah.", {
            file: ["Pilih file gambar atau dokumen"],
          }),
        ),
      );
    }

    const arrayBuffer = await fileEntry.arrayBuffer();
    const result = await this.uploadDocumentUseCase.execute(
      actor,
      {
        mosqueId,
        category: parsedCategory.data,
        fileName: fileEntry.name || "dokumen",
        bytes: new Uint8Array(arrayBuffer),
      },
      {
        ipAddress: getIpAddressFromHeaders(request.headers),
        userAgent: request.headers.get("user-agent"),
      },
    );

    return resultToHttpResponse(result, 201);
  }

  async submitVerification(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const result = await this.submitVerificationUseCase.execute(actor, mosqueId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async requestPublication(request: Request, actor: AuthenticatedActor | null, mosqueId: string) {
    const result = await this.requestPublicationUseCase.execute(actor, mosqueId, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });
    return resultToHttpResponse(result, 200);
  }

  async downloadDocument(actor: AuthenticatedActor | null, documentId: string) {
    const result = await this.downloadDocumentUseCase.execute(actor, documentId);
    if (!result.ok) {
      return resultToHttpResponse(result);
    }

    const { bytes, mimeType, safeFileName } = result.value;
    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": mimeType,
        "Content-Length": String(bytes.byteLength),
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=300",
      },
    });
  }
}
