import { type NextRequest, NextResponse } from "next/server";
import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { PublicationService } from "@/modules/publication/application/services/PublicationService";
import type { UploadedEvidenceFileDTO } from "@/modules/publication/domain/dto/PublicationRequestDTO";
import type { PublicationActor } from "@/modules/publication/domain/types/PublicationMetadata";
import {
    publicationIdParamSchema,
    publicationListQuerySchema,
    reviewPublicationBodySchema,
    submitPublicationFormSchema,
} from "@/modules/publication/infrastructure/validators/publication.validator";

export type PublicationActorResolver = (
    request: NextRequest,
) => Promise<PublicationActor | null>;

export class PublicationController {
    constructor(
        private readonly publicationService: PublicationService,
        private readonly fileStorage: FileStorageInterface,
        private readonly resolveActor: PublicationActorResolver,
    ) { }

    private async authenticate(
        request: NextRequest,
    ): Promise<Result<PublicationActor, DomainError>> {
        const actor = await this.resolveActor(request);
        if (!actor) {
            return err(
                new DomainError(
                    "UNAUTHORIZED",
                    "Sesi tidak valid atau telah berakhir.",
                    401,
                ),
            );
        }
        return ok(actor);
    }

    async submit(request: NextRequest): Promise<NextResponse> {
        const auth = await this.authenticate(request);
        if (!auth.ok) {
            return resultToHttpResponse(auth);
        }

        let formData: FormData;
        try {
            formData = await request.formData();
        } catch {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "BAD_REQUEST",
                        "Payload harus berupa multipart/form-data.",
                        400,
                    ),
                ),
            );
        }

        const rawMosqueId = formData.get("mosqueId");
        const rawChronology = formData.get("chronology");

        const parsedForm = submitPublicationFormSchema.safeParse({
            mosqueId: typeof rawMosqueId === "string" ? rawMosqueId : "",
            chronology: typeof rawChronology === "string" ? rawChronology : "",
        });

        if (!parsedForm.success) {
            const message =
                parsedForm.error.issues[0]?.message ?? "Data pengajuan tidak valid.";
            return resultToHttpResponse(
                err(new DomainError("VALIDATION_ERROR", message, 400)),
            );
        }

        const rawEntries = [
            ...formData.getAll("files"),
            ...formData.getAll("evidences"),
        ];
        const uploadedFiles: UploadedEvidenceFileDTO[] = [];

        for (const entry of rawEntries) {
            if (entry instanceof File && entry.size > 0) {
                const arrayBuffer = await entry.arrayBuffer();
                uploadedFiles.push({
                    fileName: entry.name || `bukti-${uploadedFiles.length + 1}.jpg`,
                    mimeType: entry.type,
                    sizeBytes: entry.size,
                    buffer: new Uint8Array(arrayBuffer),
                });
            }
        }

        const result = await this.publicationService.submit(auth.value, {
            mosqueId: parsedForm.data.mosqueId,
            chronology: parsedForm.data.chronology,
            files: uploadedFiles,
        });

        return resultToHttpResponse(result);
    }

    async list(request: NextRequest): Promise<NextResponse> {
        const auth = await this.authenticate(request);
        if (!auth.ok) {
            return resultToHttpResponse(auth);
        }

        const searchParams = request.nextUrl.searchParams;
        const parsedQuery = publicationListQuerySchema.safeParse({
            search: searchParams.get("search") ?? undefined,
            status: searchParams.get("status") ?? undefined,
            mosqueId: searchParams.get("mosqueId") ?? undefined,
            overdueOnly: searchParams.get("overdueOnly") ?? undefined,
            page: searchParams.get("page") ?? undefined,
            limit: searchParams.get("limit") ?? undefined,
        });

        if (!parsedQuery.success) {
            const message =
                parsedQuery.error.issues[0]?.message ?? "Parameter filter tidak valid.";
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", message, 400)),
            );
        }

        const result = await this.publicationService.paginate(
            auth.value,
            parsedQuery.data,
        );
        return resultToHttpResponse(result);
    }

    async getById(request: NextRequest, id: string): Promise<NextResponse> {
        const auth = await this.authenticate(request);
        if (!auth.ok) {
            return resultToHttpResponse(auth);
        }

        const parsedId = publicationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", "ID pengajuan tidak valid.", 400)),
            );
        }

        const result = await this.publicationService.getById(
            auth.value,
            parsedId.data.id,
        );
        return resultToHttpResponse(result);
    }

    async review(request: NextRequest, id: string): Promise<NextResponse> {
        const auth = await this.authenticate(request);
        if (!auth.ok) {
            return resultToHttpResponse(auth);
        }

        const parsedId = publicationIdParamSchema.safeParse({ id });
        if (!parsedId.success) {
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", "ID pengajuan tidak valid.", 400)),
            );
        }

        let rawBody: unknown;
        try {
            rawBody = await request.json();
        } catch {
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", "Body JSON tidak valid.", 400)),
            );
        }

        const parsedBody = reviewPublicationBodySchema.safeParse(rawBody);
        if (!parsedBody.success) {
            const message =
                parsedBody.error.issues[0]?.message ?? "Data persetujuan tidak valid.";
            return resultToHttpResponse(
                err(new DomainError("VALIDATION_ERROR", message, 400)),
            );
        }

        const result = await this.publicationService.review(auth.value, {
            publicationRequestId: parsedId.data.id,
            decision: parsedBody.data.decision,
            reviewNotes: parsedBody.data.reviewNotes,
        });

        return resultToHttpResponse(result);
    }

    async getEvidenceById(
        request: NextRequest,
        evidenceId: string,
    ): Promise<NextResponse> {
        const auth = await this.authenticate(request);
        if (!auth.ok) {
            return resultToHttpResponse(auth);
        }

        const parsedId = publicationIdParamSchema.safeParse({ id: evidenceId });
        if (!parsedId.success) {
            return resultToHttpResponse(
                err(new DomainError("BAD_REQUEST", "ID bukti foto tidak valid.", 400)),
            );
        }

        const result = await this.publicationService.getEvidence(
            auth.value,
            parsedId.data.id,
        );
        if (!result.ok) {
            return resultToHttpResponse(result);
        }

        const evidence = result.value;

        if (
            evidence.storageKey.startsWith("http://") ||
            evidence.storageKey.startsWith("https://")
        ) {
            return NextResponse.redirect(evidence.storageKey);
        }

        const fileBytes = await this.fileStorage.read(evidence.storageKey);
        if (!fileBytes) {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "NOT_FOUND",
                        "File foto bukti tidak ditemukan di storage.",
                        404,
                    ),
                ),
            );
        }

        return new NextResponse(Buffer.from(fileBytes), {
            status: 200,
            headers: {
                "Content-Type": evidence.mimeType || "application/octet-stream",
                "Content-Disposition": `inline; filename="${encodeURIComponent(evidence.fileName)}"`,
                "Cache-Control": "private, max-age=3600",
            },
        });
    }
}