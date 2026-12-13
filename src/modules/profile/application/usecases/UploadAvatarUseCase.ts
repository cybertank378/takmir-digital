import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, ForbiddenError, NotFoundError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import {
    type ActorContext,
    ProfileAuthorizationPolicy,
} from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";

export interface UploadAvatarCommand {
    readonly fileName: string;
    readonly mimeType: string;
    readonly bytes: Uint8Array;
}

function resolveExtension(fileName: string, mimeType: string): string {
    const fromName = fileName.split(".").pop()?.trim().toLowerCase() ?? "";
    if (fromName === "jpeg" || fromName === "jpg") return "jpg";
    if (fromName === "png") return "png";
    if (fromName === "webp") return "webp";

    if (mimeType === "image/png") return "png";
    if (mimeType === "image/webp") return "webp";
    return "jpg";
}

function sanitizeFolderSegment(raw: string): string {
    const cleaned = raw
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, "-");
    return cleaned || "user";
}

export class UploadAvatarUseCase {
    private readonly policy = new ProfileAuthorizationPolicy();

    constructor(
        private readonly repository: ProfileRepositoryPort,
        private readonly storage: FileStorageInterface,
    ) { }

    public async execute(
        actor: ActorContext,
        command: UploadAvatarCommand,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        let savedStorageKey: string | null = null;
        try {
            if (!this.policy.canUpdateOwnProfile(actor, actor.userId)) {
                return err(new ForbiddenError("Anda hanya dapat mengubah avatar profil sendiri."));
            }

            const entity = await this.repository.findById(actor.userId);
            if (!entity) {
                return err(new NotFoundError("Profil pengguna tidak ditemukan."));
            }

            const previousAvatar = entity.avatar;
            const extension = resolveExtension(command.fileName, command.mimeType);
            const folder = `avatars/${sanitizeFolderSegment(actor.userId)}`;

            const saved = await this.storage.save(command.bytes, extension, {
                folder,
                contentType: command.mimeType,
            });
            savedStorageKey = saved.storageKey;

            entity.updateDetails({ avatar: saved.storageKey });
            const updated = await this.repository.update(entity);

            if (
                previousAvatar &&
                previousAvatar !== saved.storageKey &&
                !previousAvatar.startsWith("http") &&
                !previousAvatar.startsWith("/")
            ) {
                await this.storage.remove(previousAvatar).catch(() => undefined);
            }

            return ok(ProfileMapper.toResponseDTO(updated));
        } catch (error) {
            if (savedStorageKey) {
                await this.storage.remove(savedStorageKey).catch(() => undefined);
            }
            console.error("[UploadAvatarUseCase] Failed to upload avatar:", {
                userId: actor.userId,
                error: error instanceof Error ? error.message : String(error),
            });
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_AVATAR_UPLOAD_FAILED", "Gagal mengunggah avatar.", 500));
        }
    }
}