import {
    type Notification as PrismaNotification,
    Prisma,
} from "@prisma/client";
import type { UserRole } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import type {
    CreateNotificationRequestDTO,
    PaginateNotificationsRequestDTO,
    UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
    NotificationRecipientRecord,
    NotificationRepositoryPort,
    PaginatedNotificationEntities,
    PendingWhatsAppDeliveryRecord,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationFilter } from "@/modules/notifications/domain/types/NotificationFilter";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

function isPlainObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseMetadata(
    raw: Prisma.JsonValue | null,
): NotificationMetadata | null {
    if (!isPlainObject(raw)) {
        return null;
    }
    return raw as NotificationMetadata;
}

export class NotificationRepository implements NotificationRepositoryPort {
    private toDomainEntity(record: PrismaNotification): NotificationEntity {
        return new NotificationEntity({
            id: record.id,
            userId: record.userId,
            roleTarget: record.roleTarget ?? null,
            mosqueId: record.mosqueId,
            referenceId: record.referenceId ?? null,
            category: record.category,
            channel: record.channel,
            stateCode: record.stateCode,
            title: record.title,
            message: record.message,
            isRead: record.isRead,
            readAt: record.readAt,
            waStatus: record.waStatus,
            waMessageId: record.waMessageId,
            waError: record.waError,
            waAttempts: record.waAttempts ?? 0,
            waNextRetryAt: record.waNextRetryAt ?? null,
            metadata: parseMetadata(record.metadata),
            deletedAt: record.deletedAt,
            createdAt: record.createdAt,
            updatedAt: record.updatedAt,
        });
    }

    private buildWhereClause(
        filter: NotificationFilter,
    ): Prisma.NotificationWhereInput {
        const where: Prisma.NotificationWhereInput = {};

        if (!filter.includeDeleted) {
            where.deletedAt = null;
        }

        if (filter.userId) {
            where.userId = filter.userId;
        }

        if (filter.roleTarget) {
            where.roleTarget = filter.roleTarget;
        }

        if (filter.mosqueId) {
            where.mosqueId = filter.mosqueId;
        }

        if (filter.referenceId) {
            where.referenceId = filter.referenceId;
        }

        if (filter.category) {
            where.category = filter.category;
        }

        if (filter.channel) {
            where.channel = filter.channel;
        }

        if (typeof filter.isRead === "boolean") {
            where.isRead = filter.isRead;
        }

        if (filter.waStatus) {
            where.waStatus = filter.waStatus;
        }

        if (filter.stateCode) {
            where.stateCode = filter.stateCode;
        }

        if (filter.search) {
            where.OR = [
                { title: { contains: filter.search, mode: "insensitive" } },
                { message: { contains: filter.search, mode: "insensitive" } },
                { stateCode: { contains: filter.search, mode: "insensitive" } },
            ];
        }

        return where;
    }

    async create(data: CreateNotificationRequestDTO): Promise<NotificationEntity> {
        const created = await prisma.notification.create({
            data: {
                userId: data.userId,
                roleTarget: data.roleTarget ?? null,
                mosqueId: data.mosqueId ?? null,
                referenceId: data.referenceId ?? null,
                category: data.category,
                channel: data.channel,
                stateCode: data.stateCode,
                title: data.title,
                message: data.message,
                waStatus: data.waStatus ?? "PENDING",
                waAttempts: data.waAttempts ?? 0,
                waNextRetryAt: data.waNextRetryAt ?? null,
                metadata: data.metadata
                    ? (data.metadata as Prisma.InputJsonValue)
                    : Prisma.JsonNull,
            },
        });

        return this.toDomainEntity(created);
    }

    async findById(id: string): Promise<NotificationEntity | null> {
        const record = await prisma.notification.findUnique({
            where: { id },
        });

        return record ? this.toDomainEntity(record) : null;
    }

    async paginate(
        params: PaginateNotificationsRequestDTO,
    ): Promise<PaginatedNotificationEntities> {
        const where = this.buildWhereClause(params.filter);
        const unreadWhere: Prisma.NotificationWhereInput = {
            AND: [
                where,
                {
                    isRead: false,
                    deletedAt: null,
                },
            ],
        };

        const skip = (params.page - 1) * params.limit;

        const include: Prisma.NotificationInclude | undefined = params.include
            ? {
                  user: params.include.user
                      ? {
                            select: {
                                id: true,
                                name: true,
                                email: true,
                                role: true,
                            },
                        }
                      : false,
                  mosque: params.include.mosque
                      ? {
                            select: {
                                id: true,
                                name: true,
                            },
                        }
                      : false,
              }
            : undefined;

        const [records, total, unreadCount] = await Promise.all([
            prisma.notification.findMany({
                where,
                include,
                orderBy: [{ createdAt: "desc" }, { id: "desc" }],
                skip,
                take: params.limit,
            }),
            prisma.notification.count({ where }),
            prisma.notification.count({ where: unreadWhere }),
        ]);

        return {
            items: records.map((record) => this.toDomainEntity(record)),
            total,
            unreadCount,
        };
    }

    async update(
        id: string,
        data: UpdateNotificationRequestDTO,
    ): Promise<NotificationEntity> {
        const updated = await prisma.notification.update({
            where: { id },
            data: {
                ...(typeof data.isRead === "boolean" ? { isRead: data.isRead } : {}),
                ...(data.readAt !== undefined ? { readAt: data.readAt } : {}),
                ...(data.waStatus !== undefined ? { waStatus: data.waStatus } : {}),
                ...(data.waMessageId !== undefined
                    ? { waMessageId: data.waMessageId }
                    : {}),
                ...(data.waError !== undefined ? { waError: data.waError } : {}),
                ...(data.waAttempts !== undefined
                    ? { waAttempts: data.waAttempts }
                    : {}),
                ...(data.waNextRetryAt !== undefined
                    ? { waNextRetryAt: data.waNextRetryAt }
                    : {}),
            },
        });

        return this.toDomainEntity(updated);
    }

    async markAllAsRead(userId: string): Promise<number> {
        const result = await prisma.notification.updateMany({
            where: {
                userId,
                isRead: false,
                deletedAt: null,
            },
            data: {
                isRead: true,
                readAt: new Date(),
            },
        });

        return result.count;
    }

    async softDelete(id: string): Promise<void> {
        await prisma.notification.update({
            where: { id },
            data: {
                deletedAt: new Date(),
            },
        });
    }

    async restore(id: string): Promise<NotificationEntity> {
        const restored = await prisma.notification.update({
            where: { id },
            data: {
                deletedAt: null,
            },
        });

        return this.toDomainEntity(restored);
    }

    async findRecipientsByRoles(params: {
        readonly roles: readonly UserRole[];
        readonly mosqueId?: string;
    }): Promise<readonly NotificationRecipientRecord[]> {
        const adminRoles = params.roles.filter(
            (role) => role === "SUPER_ADMIN" || role === "ADMIN_LTMNU",
        );
        const includesManagerRole = params.roles.includes("PENGURUS_MASJID");

        const roleConditions: Prisma.UserWhereInput[] = [];
        if (adminRoles.length > 0) {
            roleConditions.push({ role: { in: adminRoles } });
        }
        // Pengurus masjid hanya boleh ditarget jika mosqueId spesifik tersedia
        // untuk mencegah broadcast massal ke seluruh masjid.
        if (includesManagerRole && params.mosqueId) {
            roleConditions.push({
                role: "PENGURUS_MASJID",
                mosqueId: params.mosqueId,
            });
        }

        if (roleConditions.length === 0) {
            return [];
        }

        const users = await prisma.user.findMany({
            where: {
                status: "AKTIF",
                OR: roleConditions,
            },
            select: {
                id: true,
                name: true,
                phone: true,
                role: true,
            },
        });

        return users.map((user) => ({
            id: user.id,
            name: user.name,
            phone: user.phone,
            role: user.role,
        }));
    }

    async findRecipientsByIds(
        userIds: readonly string[],
    ): Promise<readonly NotificationRecipientRecord[]> {
        const uniqueIds = Array.from(
            new Set(userIds.map((id) => id.trim()).filter((id) => id.length > 0)),
        );

        if (uniqueIds.length === 0) {
            return [];
        }

        const users = await prisma.user.findMany({
            where: {
                id: { in: uniqueIds },
            },
            select: {
                id: true,
                name: true,
                phone: true,
                role: true,
            },
        });

        return users.map((user) => ({
            id: user.id,
            name: user.name,
            phone: user.phone,
            role: user.role,
        }));
    }

    async findPendingWhatsAppDeliveries(params: {
        readonly limit: number;
        readonly maxAttempts: number;
        readonly now?: Date;
    }): Promise<readonly PendingWhatsAppDeliveryRecord[]> {
        const now = params.now ?? new Date();
        const safeLimit = Math.max(1, Math.min(200, Math.floor(params.limit)));
        const safeMaxAttempts = Math.max(1, Math.floor(params.maxAttempts));

        const rows = await prisma.notification.findMany({
            where: {
                deletedAt: null,
                channel: { in: ["WHATSAPP", "BOTH"] },
                waStatus: "PENDING",
                waAttempts: { lt: safeMaxAttempts },
                OR: [
                    { waNextRetryAt: null },
                    { waNextRetryAt: { lte: now } },
                ],
            },
            include: {
                user: {
                    select: {
                        name: true,
                        phone: true,
                    },
                },
            },
            orderBy: [{ createdAt: "asc" }, { id: "asc" }],
            take: safeLimit,
        });

        return rows.map((row) => ({
            notificationId: row.id,
            userId: row.userId,
            recipientName: row.user.name,
            recipientPhone: row.user.phone,
            title: row.title,
            message: row.message,
            waAttempts: row.waAttempts,
        }));
    }
}