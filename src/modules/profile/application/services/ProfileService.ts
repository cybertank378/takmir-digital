import type { PaginatedResultDTO } from "@/core/base/PaginationDTO";
import { err, ok, type Result } from "@/core/base/Result";
import { DomainError, NotFoundError } from "@/core/errors/DomainError";
import type { FileStorageInterface } from "@/core/utils/FileStorageInterface";
import { CreateProfileUseCase } from "@/modules/profile/application/usecases/CreateProfileUseCase";
import { DeleteProfileUseCase } from "@/modules/profile/application/usecases/DeleteProfileUseCase";
import { GetProfileByIdUseCase } from "@/modules/profile/application/usecases/GetProfileByIdUseCase";
import { PaginateProfilesUseCase } from "@/modules/profile/application/usecases/PaginateProfilesUseCase";
import { RemoveAvatarUseCase } from "@/modules/profile/application/usecases/RemoveAvatarUseCase";
import { RestoreProfileUseCase } from "@/modules/profile/application/usecases/RestoreProfileUseCase";
import { UpdateProfileUseCase } from "@/modules/profile/application/usecases/UpdateProfileUseCase";
import {
    type UploadAvatarCommand,
    UploadAvatarUseCase,
} from "@/modules/profile/application/usecases/UploadAvatarUseCase";
import type {
    CreateProfileRequestDTO,
    PaginateProfilesRequestDTO,
    UpdateProfileRequestDTO,
} from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import type { ActorContext } from "@/modules/profile/domain/policies/ProfileAuthorizationPolicy";
import type { ProfileInclude } from "@/modules/profile/domain/types/ProfileInclude";

export interface AvatarBinaryPayload {
    readonly bytes: Uint8Array;
    readonly contentType: string;
}

function inferContentTypeFromKey(storageKey: string): string {
    const lower = storageKey.toLowerCase();
    if (lower.endsWith(".png")) return "image/png";
    if (lower.endsWith(".webp")) return "image/webp";
    return "image/jpeg";
}

export class ProfileService {
    private readonly getByIdUseCase: GetProfileByIdUseCase;
    private readonly updateUseCase: UpdateProfileUseCase;
    private readonly createUseCase: CreateProfileUseCase;
    private readonly deleteUseCase: DeleteProfileUseCase;
    private readonly restoreUseCase: RestoreProfileUseCase;
    private readonly paginateUseCase: PaginateProfilesUseCase;
    private readonly uploadAvatarUseCase?: UploadAvatarUseCase;
    private readonly removeAvatarUseCase?: RemoveAvatarUseCase;

    constructor(
        private readonly repository: ProfileRepositoryPort,
        private readonly storage?: FileStorageInterface,
    ) {
        this.getByIdUseCase = new GetProfileByIdUseCase(repository);
        this.updateUseCase = new UpdateProfileUseCase(repository);
        this.createUseCase = new CreateProfileUseCase(repository);
        this.deleteUseCase = new DeleteProfileUseCase(repository);
        this.restoreUseCase = new RestoreProfileUseCase(repository);
        this.paginateUseCase = new PaginateProfilesUseCase(repository);
        if (storage) {
            this.uploadAvatarUseCase = new UploadAvatarUseCase(repository, storage);
            this.removeAvatarUseCase = new RemoveAvatarUseCase(repository, storage);
        }
    }

    public getMyProfile(
        actor: ActorContext,
        include?: ProfileInclude,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        return this.getByIdUseCase.execute(actor, actor.userId, include);
    }

    public updateMyProfile(
        actor: ActorContext,
        payload: UpdateProfileRequestDTO,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        return this.updateUseCase.execute(actor, actor.userId, payload);
    }

    public uploadMyAvatar(
        actor: ActorContext,
        command: UploadAvatarCommand,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        if (!this.uploadAvatarUseCase) {
            return Promise.resolve(
                err(new DomainError("STORAGE_NOT_CONFIGURED", "Layanan penyimpanan belum tersedia.", 500)),
            );
        }
        return this.uploadAvatarUseCase.execute(actor, command);
    }

    public removeMyAvatar(actor: ActorContext): Promise<Result<ProfileResponseDTO, DomainError>> {
        if (!this.removeAvatarUseCase) {
            return Promise.resolve(
                err(new DomainError("STORAGE_NOT_CONFIGURED", "Layanan penyimpanan belum tersedia.", 500)),
            );
        }
        return this.removeAvatarUseCase.execute(actor);
    }

    public async getMyAvatarBytes(
        actor: ActorContext,
    ): Promise<Result<AvatarBinaryPayload, DomainError>> {
        try {
            const entity = await this.repository.findById(actor.userId);
            const avatarKey = entity?.avatar;
            if (!entity || !avatarKey) {
                return err(new NotFoundError("Avatar pengguna belum tersedia."));
            }

            if (!this.storage || avatarKey.startsWith("http") || avatarKey.startsWith("/")) {
                return err(new NotFoundError("Berkas avatar tidak tersimpan di object storage."));
            }

            const bytes = await this.storage.read(avatarKey);
            if (!bytes) {
                return err(new NotFoundError("Berkas avatar tidak ditemukan di penyimpanan."));
            }

            return ok({
                bytes,
                contentType: inferContentTypeFromKey(avatarKey),
            });
        } catch {
            return err(new DomainError("AVATAR_READ_FAILED", "Gagal membaca berkas avatar."));
        }
    }

    public getById(
        actor: ActorContext,
        id: string,
        include?: ProfileInclude,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        return this.getByIdUseCase.execute(actor, id, include);
    }

    public create(
        payload: CreateProfileRequestDTO,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        return this.createUseCase.execute(payload);
    }

    public delete(actor: ActorContext, id: string): Promise<Result<void, DomainError>> {
        return this.deleteUseCase.execute(actor, id);
    }

    public restore(
        actor: ActorContext,
        id: string,
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        return this.restoreUseCase.execute(actor, id);
    }

    public paginate(
        request: PaginateProfilesRequestDTO,
    ): Promise<Result<PaginatedResultDTO<ProfileResponseDTO>, DomainError>> {
        return this.paginateUseCase.execute(request);
    }
}