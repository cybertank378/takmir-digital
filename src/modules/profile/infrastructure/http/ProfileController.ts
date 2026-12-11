import { err } from "@/core/base/Result";
import { DomainError, UnauthorizedError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import type { ProfileService } from "@/modules/profile/application/services/ProfileService";
import type { ActorContext } from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";
import {
    updateProfileSchema,
    validateAvatarFile,
} from "@/modules/profile/infrastructure/validators/profile.validator";

export type SessionActorResolver = (request: Request) => Promise<ActorContext | null>;

export class ProfileController {
    constructor(
        private readonly service: ProfileService,
        private readonly resolveActor: SessionActorResolver,
    ) { }

    private async requireActor(request: Request): Promise<ActorContext | Response> {
        const actor = await this.resolveActor(request);
        if (!actor) {
            return resultToHttpResponse(err(new UnauthorizedError("Autentikasi diperlukan")));
        }
        return actor;
    }

    public async getMyProfile(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        const result = await this.service.getMyProfile(actorOrResponse);
        return resultToHttpResponse(result);
    }

    public async updateMyProfile(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        let rawBody: unknown;
        try {
            rawBody = await request.json();
        } catch {
            return resultToHttpResponse(
                err(new DomainError("INVALID_JSON", "Format JSON pada request body tidak valid.", 400)),
            );
        }

        const parsed = updateProfileSchema.safeParse(rawBody);
        if (!parsed.success) {
            return resultToHttpResponse(err(handleZodError(parsed.error)));
        }

        const result = await this.service.updateMyProfile(actorOrResponse, parsed.data);
        return resultToHttpResponse(result);
    }

    public async getMyAvatar(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        const result = await this.service.getMyAvatarBytes(actorOrResponse);
        if (!result.ok) {
            return resultToHttpResponse(result);
        }

        const body = new Uint8Array(result.value.bytes);
        return new Response(body, {
            status: 200,
            headers: {
                "Content-Type": result.value.contentType,
                "Cache-Control": "private, no-store, max-age=0",
            },
        });
    }

    public async uploadMyAvatar(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        let formData: FormData;
        try {
            formData = await request.formData();
        } catch {
            return resultToHttpResponse(
                err(
                    new DomainError("INVALID_FORM_DATA", "Data multipart/form-data tidak valid.", 400),
                ),
            );
        }

        const rawFile = formData.get("file");
        if (!(rawFile instanceof File)) {
            return resultToHttpResponse(
                err(new DomainError("AVATAR_FILE_REQUIRED", "File avatar wajib diunggah.", 400)),
            );
        }

        const fileValidation = validateAvatarFile(rawFile);
        if (!fileValidation.ok) {
            return resultToHttpResponse(
                err(
                    new DomainError(
                        "INVALID_AVATAR_FILE",
                        fileValidation.message ?? "File avatar tidak valid.",
                        400,
                    ),
                ),
            );
        }

        const arrayBuffer = await rawFile.arrayBuffer();
        const result = await this.service.uploadMyAvatar(actorOrResponse, {
            fileName: rawFile.name,
            mimeType: rawFile.type,
            bytes: new Uint8Array(arrayBuffer),
        });

        return resultToHttpResponse(result);
    }

    public async deleteMyAvatar(request: Request): Promise<Response> {
        const actorOrResponse = await this.requireActor(request);
        if (actorOrResponse instanceof Response) {
            return actorOrResponse;
        }

        const result = await this.service.removeMyAvatar(actorOrResponse);
        return resultToHttpResponse(result);
    }
}