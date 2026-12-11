// src/modules/notifications/domain/mappers/NotificationMapper.ts
import type { NotificationResponseDTO } from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import {
    NotificationEntity,
    type NotificationEntityProps,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import { NotificationCode } from "@/modules/notifications/domain/value-objects/NotificationCode";

export interface PersistedNotificationRecord {
    readonly id: string;
    readonly code: string;
    readonly eventType: NotificationEntityProps["eventType"];
    readonly channel: NotificationEntityProps["channel"];
    readonly status: NotificationEntityProps["status"];
    readonly targetRoles: readonly NotificationEntityProps["targetRoles"][number][];
    readonly title: string;
    readonly message: string;
    readonly metadata: NotificationEntityProps["metadata"];
    readonly createdAt: Date | string;
    readonly updatedAt: Date | string;
    readonly deletedAt?: Date | string | null;
}

export class NotificationMapper {
    toResponseDTO(entity: NotificationEntity): NotificationResponseDTO {
        return {
            id: entity.id,
            code: entity.code.toString(),
            eventType: entity.eventType,
            channel: entity.channel,
            status: entity.status,
            targetRoles: entity.targetRoles,
            title: entity.title,
            message: entity.message,
            metadata: entity.metadata,
            createdAt: entity.createdAt.toISOString(),
            updatedAt: entity.updatedAt.toISOString(),
            deletedAt: entity.deletedAt ? entity.deletedAt.toISOString() : null,
        };
    }

    toEntityFromPersistence(raw: PersistedNotificationRecord): NotificationEntity {
        return new NotificationEntity({
            id: raw.id,
            code: NotificationCode.create(raw.code),
            eventType: raw.eventType,
            channel: raw.channel,
            status: raw.status,
            targetRoles: raw.targetRoles,
            title: raw.title,
            message: raw.message,
            metadata: raw.metadata,
            createdAt: raw.createdAt instanceof Date ? raw.createdAt : new Date(raw.createdAt),
            updatedAt: raw.updatedAt instanceof Date ? raw.updatedAt : new Date(raw.updatedAt),
            deletedAt:
                raw.deletedAt === undefined || raw.deletedAt === null
                    ? null
                    : raw.deletedAt instanceof Date
                        ? raw.deletedAt
                        : new Date(raw.deletedAt),
        });
    }
}