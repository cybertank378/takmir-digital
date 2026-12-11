import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import {
    ProfileEntity,
    type ProfileProps,
} from "@/modules/profile/domain/entities/ProfileEntity";
import { ProfileCode } from "@/modules/profile/domain/value-objects/ProfileCode";

export interface ProfileRecord {
    readonly id: string;
    readonly code?: string | null;
    readonly name: string;
    readonly email: string;
    readonly username?: string | null;
    readonly phone?: string | null;
    readonly avatar?: string | null;
    readonly role: string;
    readonly status?: string | null;
    readonly mosqueId?: string | null;
    readonly createdAt: Date | string;
    readonly updatedAt: Date | string;
}

export class ProfileMapper {
    public static toDomain(record: ProfileRecord): ProfileEntity {
        const fallbackCode = `USR-${record.id.slice(0, 8).toUpperCase()}`;
        const resolvedName = record.name.trim() || record.email;

        const props: ProfileProps = {
            userId: record.id,
            code: ProfileCode.create(record.code || fallbackCode),
            name: resolvedName,
            email: record.email,
            username: record.username ?? null,
            phone: record.phone ?? null,
            avatar: record.avatar ?? null,
            role: record.role,
            status: record.status ?? null,
            mosqueId: record.mosqueId ?? null,
            metadata: {
                createdAt: new Date(record.createdAt),
                updatedAt: new Date(record.updatedAt),
                deletedAt: null,
            },
        };

        return ProfileEntity.create(record.id, props);
    }

    public static toResponseDTO(entity: ProfileEntity): ProfileResponseDTO {
        return {
            id: entity.id,
            userId: entity.userId,
            code: entity.code.value,
            name: entity.name,
            email: entity.email,
            username: entity.username,
            phone: entity.phone,
            avatar: entity.avatar,
            role: entity.role,
            status: entity.status,
            mosqueId: entity.mosqueId,
            createdAt: entity.metadata.createdAt.toISOString(),
            updatedAt: entity.metadata.updatedAt.toISOString(),
        };
    }
}