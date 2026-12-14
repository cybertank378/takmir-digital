import { type NextRequest, NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { GetPublicDocumentUseCase } from "@/modules/portal/application/usecases/GetPublicDocumentUseCase";
import type { GetPublicMosqueProfileUseCase } from "@/modules/portal/application/usecases/GetPublicMosqueProfileUseCase";
import { publicMosqueCodeParamSchema } from "@/modules/portal/infrastructure/validators/publicProfile.validator";

export class PublicMosqueProfileController {
    constructor(
        private readonly getPublicMosqueProfileUseCase: GetPublicMosqueProfileUseCase,
        private readonly getPublicDocumentUseCase: GetPublicDocumentUseCase,
        private readonly fileStorage: FileStorageInterface,
    ) { }

    async getByCode(request: NextRequest, code: string): Promise<NextResponse> {
        const parsed = publicMosqueCodeParamSchema.safeParse({ code });
        if (!parsed.success) {
            const message =
                parsed.error.issues[0]?.message ?? "Kode profil masjid tidak valid.";
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", message, 400)),
            );
        }

        const baseUrl =
            process.env.NEXT_PUBLIC_APP_URL ?? new URL(request.url).origin;

        const result = await this.getPublicMosqueProfileUseCase.execute({
            ltmnuCode: parsed.data.code,
            baseUrl,
        });

        return resultToHttpResponse(result);
    }

    async getDocumentById(id: string): Promise<NextResponse> {
        const result = await this.getPublicDocumentUseCase.execute({
            documentId: id,
        });

        if (!result.ok) {
            return resultToHttpResponse(result);
        }

        const doc = result.value;

        if (
            doc.storageKey.startsWith("http://") ||
            doc.storageKey.startsWith("https://")
        ) {
            return NextResponse.redirect(doc.storageKey);
        }

        const fileBytes = await this.fileStorage.read(doc.storageKey);

        if (!fileBytes) {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "NOT_FOUND",
                        "File fisik tidak ditemukan di storage.",
                        404,
                    ),
                ),
            );
        }

        return new NextResponse(Buffer.from(fileBytes), {
            status: 200,
            headers: {
                "Content-Type": doc.mimeType || "application/octet-stream",
                "Content-Disposition": `inline; filename="${encodeURIComponent(doc.fileName)}"`,
                "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
            },
        });
    }
}