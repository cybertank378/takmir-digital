import { AccountStatus, UserRole } from "@/libs/enums";
import type { NormalizedNotificationQuery } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import {
    NotificationEntity,
    type NotificationEntityProps,
} from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    AdminRecipientProviderPort,
    AdminWhatsAppRecipient,
    NotificationRepositoryPort,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

export interface PrismaUserRecipientClient {
    readonly user: {
        findMany(args: {
            readonly where: {
                readonly role: { readonly in: readonly UserRole[] };
                readonly status: AccountStatus;
            };
            readonly select: {
                readonly id: true;
                readonly name: true;
                readonly role: true;
                readonly phone: true;
                readonly status: true;
            };
        }): Promise<
            readonly {
                readonly id: string;
                readonly name: string;
                readonly role: UserRole;
                readonly phone: string | null;
                readonly status: AccountStatus;
            }[]
        >;
    };
}

export class PrismaAdminRecipientProvider implements AdminRecipientProviderPort {
    private readonly prismaClient: PrismaUserRecipientClient;

    constructor(prismaClient: PrismaUserRecipientClient) {
        this.prismaClient = prismaClient;
    }

    async listSuperAdminsAndLtmnuAdmins(): Promise<readonly AdminWhatsAppRecipient[]> {
        const users = await this.prismaClient.user.findMany({
            where: {
                role: { in: [UserRole.SUPER_ADMIN, UserRole.ADMIN_LTMNU] },
                status: AccountStatus.AKTIF,
            },
            select: {
                id: true,
                name: true,
                role: true,
                phone: true,
                status: true,
            },
        });

        const mapped: AdminWhatsAppRecipient[] = [];
        for (const row of users) {
            if (row.role === UserRole.SUPER_ADMIN || row.role === UserRole.ADMIN_LTMNU) {
                mapped.push({
                    id: row.id,
                    name: row.name,
                    role: row.role,
                    whatsappPhone: row.phone,
                    isActive: row.status === AccountStatus.AKTIF,
                });
            }
        }

        return mapped;
    }
}

export class NotificationRepository implements NotificationRepositoryPort {
    private readonly store = new Map<string, NotificationEntity>();

    async save(entity: NotificationEntity): Promise<NotificationEntity> {
        this.store.set(entity.id, entity);
        return entity;
    }

    async update(
        id: string,
        patch: {
            readonly title?: string;
            readonly message?: string;
            readonly status?: NotificationEntityProps["status"];
            readonly metadata?: NotificationMetadata;
        },
    ): Promise<NotificationEntity | null> {
        const existing = this.store.get(id);
        if (!existing) {
            return null;
        }

        const updated = new NotificationEntity({
            id: existing.id,
            code: existing.code,
            eventType: existing.eventType,
            channel: existing.channel,
            status: patch.status ?? existing.status,
            targetRoles: existing.targetRoles,
            title: patch.title ?? existing.title,
            message: patch.message ?? existing.message,
            metadata: patch.metadata ?? existing.metadata,
            createdAt: existing.createdAt,
            updatedAt: new Date(),
            deletedAt: existing.deletedAt,
        });

        this.store.set(id, updated);
        return updated;
    }

    async findById(id: string, includeDeleted = false): Promise<NotificationEntity | null> {
        const found = this.store.get(id);
        if (!found) {
            return null;
        }
        if (!includeDeleted && found.deletedAt !== null) {
            return null;
        }
        return found;
    }

    async paginate(
        query: NormalizedNotificationQuery,
    ): Promise<{ readonly items: readonly NotificationEntity[]; readonly total: number }> {
        const filtered = Array.from(this.store.values()).filter((item) => {
            if (!query.filter.includeDeleted && item.deletedAt !== null) {
                return false;
            }
            if (query.filter.eventType && item.eventType !== query.filter.eventType) {
                return false;
            }
            if (query.filter.channel && item.channel !== query.filter.channel) {
                return false;
            }
            if (query.filter.status && item.status !== query.filter.status) {
                return false;
            }
            if (query.filter.targetRole && !item.targetRoles.includes(query.filter.targetRole)) {
                return false;
            }
            if (query.filter.mosqueId && item.metadata.target.mosqueId !== query.filter.mosqueId) {
                return false;
            }
            if (query.filter.search) {
                const haystack = [
                    item.code.toString(),
                    item.title,
                    item.message,
                    item.metadata.target.name,
                    item.metadata.actor.name,
                ]
                    .join(" ")
                    .toLowerCase();
                if (!haystack.includes(query.filter.search)) {
                    return false;
                }
            }
            return true;
        });

        const sorted = filtered.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
        const sliced = sorted.slice(query.offset, query.offset + query.pageSize);

        return {
            items: sliced,
            total: sorted.length,
        };
    }

    async softDelete(id: string): Promise<boolean> {
        const existing = this.store.get(id);
        if (!existing || existing.deletedAt !== null) {
            return false;
        }

        this.store.set(
            id,
            new NotificationEntity({
                id: existing.id,
                code: existing.code,
                eventType: existing.eventType,
                channel: existing.channel,
                status: existing.status,
                targetRoles: existing.targetRoles,
                title: existing.title,
                message: existing.message,
                metadata: existing.metadata,
                createdAt: existing.createdAt,
                updatedAt: new Date(),
                deletedAt: new Date(),
            }),
        );

        return true;
    }

    async restore(id: string): Promise<boolean> {
        const existing = this.store.get(id);
        if (!existing || existing.deletedAt === null) {
            return false;
        }

        this.store.set(
            id,
            new NotificationEntity({
                id: existing.id,
                code: existing.code,
                eventType: existing.eventType,
                channel: existing.channel,
                status: existing.status,
                targetRoles: existing.targetRoles,
                title: existing.title,
                message: existing.message,
                metadata: existing.metadata,
                createdAt: existing.createdAt,
                updatedAt: new Date(),
                deletedAt: null,
            }),
        );

        return true;
    }
}