import type { NotificationCategory } from "@/libs/enums";
import type { Prisma, Notification as PrismaNotification } from "@/libs/prisma";
import type {
  NotificationPendingWaRow,
  NotificationRecipientRow,
} from "@/modules/notifications/domain/builders/NotificationQueryBuilder";
import type {
  NotificationResponseDTO,
  NotificationSpecType,
  PaginatedNotificationsResponseDTO,
} from "@/modules/notifications/domain/dto/NotificationResponseDTO";
import { NotificationEntity } from "@/modules/notifications/domain/entities/NotificationEntity";
import type {
  NotificationRecipientRecord,
  PendingWhatsAppDeliveryRecord,
} from "@/modules/notifications/domain/interfaces/NotificationInterfaces";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseMetadata(raw: Prisma.JsonValue | null): NotificationMetadata | null {
  if (!isPlainObject(raw)) {
    return null;
  }
  return raw as NotificationMetadata;
}

export function mapNotificationRecordToEntity(record: PrismaNotification): NotificationEntity {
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

export function mapNotificationRecipientRowToRecord(
  user: NotificationRecipientRow,
): NotificationRecipientRecord {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    role: user.role,
  };
}

export function mapPendingWhatsAppRowToRecord(
  row: NotificationPendingWaRow,
): PendingWhatsAppDeliveryRecord {
  return {
    notificationId: row.id,
    userId: row.userId,
    recipientName: row.user.name,
    recipientPhone: row.user.phone,
    title: row.title,
    message: row.message,
    waAttempts: row.waAttempts,
  };
}

export function mapCategoryToSpecType(category: NotificationCategory): NotificationSpecType {
  switch (category) {
    case "BRANDING":
      return "qr_code";
    case "PUBLICATION":
      return "publikasi";
    case "VERIFICATION":
      return "verifikasi";
    case "ACCOUNT":
      return "akun";
    default:
      return "sistem";
  }
}

export function toNotificationResponseDTO(entity: NotificationEntity): NotificationResponseDTO {
  const { props } = entity;
  return {
    id: props.id,
    userId: props.userId,
    roleTarget: props.roleTarget ?? null,
    mosqueId: props.mosqueId,
    referenceId: props.referenceId ?? props.metadata?.referenceId ?? null,
    category: props.category,
    type: mapCategoryToSpecType(props.category),
    channel: props.channel,
    stateCode: props.stateCode,
    title: props.title,
    message: props.message,
    isRead: props.isRead,
    readAt: props.readAt ? props.readAt.toISOString() : null,
    waStatus: props.waStatus,
    waMessageId: props.waMessageId,
    waError: props.waError,
    waAttempts: props.waAttempts ?? 0,
    waNextRetryAt: props.waNextRetryAt ? props.waNextRetryAt.toISOString() : null,
    metadata: props.metadata,
    createdAt: props.createdAt.toISOString(),
    updatedAt: props.updatedAt.toISOString(),
  };
}

export function toPaginatedNotificationsResponseDTO(params: {
  readonly items: readonly NotificationEntity[];
  readonly total: number;
  readonly unreadCount: number;
  readonly page: number;
  readonly limit: number;
}): PaginatedNotificationsResponseDTO {
  const totalPages = params.limit > 0 ? Math.ceil(params.total / params.limit) : 0;

  return {
    items: params.items.map(toNotificationResponseDTO),
    total: params.total,
    unreadCount: params.unreadCount,
    page: params.page,
    limit: params.limit,
    totalPages,
  };
}
