import type { UserRole } from "@/libs/enums";
import { prisma } from "@/libs/prisma";
import { NotificationQueryBuilder } from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import type {
  CreateNotificationRequestDTO,
  PaginateNotificationsRequestDTO,
  UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
  NotificationRecipientRecord,
  NotificationRepositoryPort,
  PaginatedNotificationEntities,
  PendingWhatsAppDeliveryRecord,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import {
  mapNotificationRecipientRowToRecord,
  mapNotificationRecordToEntity,
  mapPendingWhatsAppRowToRecord,
} from "@/modules/notifications/domain/mappers/NotificationMapper";

export class NotificationRepository implements NotificationRepositoryPort {
  async create(data: CreateNotificationRequestDTO): Promise<NotificationEntity> {
    const created = await prisma.notification.create(
      NotificationQueryBuilder.buildCreateArgs(data),
    );
    return mapNotificationRecordToEntity(created);
  }

  async findById(id: string): Promise<NotificationEntity | null> {
    const record = await prisma.notification.findUnique(
      NotificationQueryBuilder.buildFindByIdArgs(id),
    );
    return record ? mapNotificationRecordToEntity(record) : null;
  }

  async paginate(params: PaginateNotificationsRequestDTO): Promise<PaginatedNotificationEntities> {
    const { findManyArgs, totalCountArgs, unreadCountArgs } =
      NotificationQueryBuilder.buildPaginateArgs(params);

    const [records, total, unreadCount] = await Promise.all([
      prisma.notification.findMany(findManyArgs),
      prisma.notification.count(totalCountArgs),
      prisma.notification.count(unreadCountArgs),
    ]);

    return {
      items: records.map(mapNotificationRecordToEntity),
      total,
      unreadCount,
    };
  }

  async update(id: string, data: UpdateNotificationRequestDTO): Promise<NotificationEntity> {
    const updated = await prisma.notification.update(
      NotificationQueryBuilder.buildUpdateArgs(id, data),
    );
    return mapNotificationRecordToEntity(updated);
  }

  async markAllAsRead(userId: string): Promise<number> {
    const result = await prisma.notification.updateMany(
      NotificationQueryBuilder.buildMarkAllAsReadArgs(userId),
    );
    return result.count;
  }

  async softDelete(id: string): Promise<void> {
    await prisma.notification.update(NotificationQueryBuilder.buildSoftDeleteArgs(id));
  }

  async restore(id: string): Promise<NotificationEntity> {
    const restored = await prisma.notification.update(
      NotificationQueryBuilder.buildRestoreArgs(id),
    );
    return mapNotificationRecordToEntity(restored);
  }

  async findRecipientsByRoles(params: {
    readonly roles: readonly UserRole[];
    readonly mosqueId?: string;
  }): Promise<readonly NotificationRecipientRecord[]> {
    const args = NotificationQueryBuilder.buildFindRecipientsByRolesArgs(params);
    if (!args) {
      return [];
    }

    const users = await prisma.user.findMany(args);
    return users.map(mapNotificationRecipientRowToRecord);
  }

  async findRecipientsByIds(
    userIds: readonly string[],
  ): Promise<readonly NotificationRecipientRecord[]> {
    const args = NotificationQueryBuilder.buildFindRecipientsByIdsArgs(userIds);
    if (!args) {
      return [];
    }

    const users = await prisma.user.findMany(args);
    return users.map(mapNotificationRecipientRowToRecord);
  }

  async findPendingWhatsAppDeliveries(params: {
    readonly limit: number;
    readonly maxAttempts: number;
    readonly now?: Date;
  }): Promise<readonly PendingWhatsAppDeliveryRecord[]> {
    const rows = await prisma.notification.findMany(
      NotificationQueryBuilder.buildFindPendingWhatsAppDeliveriesArgs(params),
    );
    return rows.map(mapPendingWhatsAppRowToRecord);
  }
}
