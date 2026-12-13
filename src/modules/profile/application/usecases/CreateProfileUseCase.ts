import { err, ok, type Result } from "@/core/base/Result";
import { DomainError } from "@/core/errors/DomainError";
import type { CreateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { ProfileEntity } from "@/modules/profile/domain/entities/ProfileEntity";
import type { ProfileRepositoryPort } from "@/modules/profile/domain/interfaces/ProfileInterfaces";
import { ProfileMapper } from "@/modules/profile/domain/mappers/ProfileMapper";
import { ProfileCode } from "@/modules/profile/domain/value-objects/ProfileCode";

export class CreateProfileUseCase {
    constructor(private readonly repository: ProfileRepositoryPort) { }

    public async execute(
        payload: CreateProfileRequestDTO,
        defaultRole = "PENGURUS_MASJID",
    ): Promise<Result<ProfileResponseDTO, DomainError>> {
        try {
            const trimmedName = payload.name.trim();
            if (trimmedName.length < 2) {
                return err(
                    new DomainError("INVALID_PROFILE_NAME", "Nama lengkap minimal 2 karakter."),
                );
            }

            const now = new Date();
            const entity = ProfileEntity.create(payload.userId, {
                userId: payload.userId,
                code: ProfileCode.create(payload.code),
                name: trimmedName,
                email: payload.email.trim().toLowerCase(),
                username: payload.username?.trim() || null,
                phone: payload.phone ? payload.phone.trim() : null,
                avatar: payload.avatar ? payload.avatar.trim() : null,
                role: defaultRole,
                status: "AKTIF",
                mosqueId: null,
                metadata: {
                    createdAt: now,
                    updatedAt: now,
                    deletedAt: null,
                },
            });

            const created = await this.repository.create(entity);
            return ok(ProfileMapper.toResponseDTO(created));
        } catch (error) {
            if (error instanceof DomainError) {
                return err(error);
            }
            return err(new DomainError("PROFILE_CREATE_FAILED", "Gagal membuat profil."));
        }
    }
}