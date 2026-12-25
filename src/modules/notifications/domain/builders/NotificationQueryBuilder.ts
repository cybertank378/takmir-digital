import type {
  NotificationCategory,
  NotificationChannel,
  NotificationDeliveryStatus,
  UserRole,
} from "@/libs/enums";
import { Prisma } from "@/libs/prisma";
import type {
  CreateNotificationRequestDTO,
  PaginateNotificationsRequestDTO,
  UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationFilter } from "@/modules/notifications/domain/types/NotificationFilter";

export const NOTIFICATION_PENDING_WA_INCLUDE = {
  user: {
    select: {
      name: true,
      phone: true,
    },
  },
} as const satisfies Prisma.NotificationInclude;

export type NotificationPendingWaRow = Prisma.NotificationGetPayload<{
  include: typeof NOTIFICATION_PENDING_WA_INCLUDE;
}>;

export const NOTIFICATION_RECIPIENT_SELECT = {
  id: true,
  name: true,
  phone: true,
  role: true,
} as const satisfies Prisma.UserSelect;

export type NotificationRecipientRow = Prisma.UserGetPayload<{
  select: typeof NOTIFICATION_RECIPIENT_SELECT;
}>;

export class NotificationQueryBuilder {
  private filter: NotificationFilter = {
    includeDeleted: false,
  };

  forUser(userId?: string): this {
    const trimmed = userId?.trim();
    if (trimmed) {
      this.filter = { ...this.filter, userId: trimmed };
    }
    return this;
  }

  forRoleTarget(roleTarget?: UserRole): this {
    if (roleTarget) {
      this.filter = { ...this.filter, roleTarget };
    }
    return this;
  }

  forMosque(mosqueId?: string): this {
    const trimmed = mosqueId?.trim();
    if (trimmed) {
      this.filter = { ...this.filter, mosqueId: trimmed };
    }
    return this;
  }

  forReference(referenceId?: string): this {
    const trimmed = referenceId?.trim();
    if (trimmed) {
      this.filter = { ...this.filter, referenceId: trimmed };
    }
    return this;
  }

  withCategory(category?: NotificationCategory): this {
    if (category) {
      this.filter = { ...this.filter, category };
    }
    return this;
  }

  withChannel(channel?: NotificationChannel): this {
    if (channel) {
      this.filter = { ...this.filter, channel };
    }
    return this;
  }

  withReadStatus(isRead?: boolean): this {
    if (typeof isRead === "boolean") {
      this.filter = { ...this.filter, isRead };
    }
    return this;
  }

  withWaStatus(waStatus?: NotificationDeliveryStatus): this {
    if (waStatus) {
      this.filter = { ...this.filter, waStatus };
    }
    return this;
  }

  withStateCode(stateCode?: string): this {
    const trimmed = stateCode?.trim();
    if (trimmed) {
      this.filter = { ...this.filter, stateCode: trimmed };
    }
    return this;
  }

  withSearch(search?: string): this {
    const trimmed = search?.trim();
    if (trimmed) {
      this.filter = { ...this.filter, search: trimmed };
    }
    return this;
  }

  includeDeleted(flag: boolean): this {
    this.filter = { ...this.filter, includeDeleted: flag };
    return this;
  }

  build(): NotificationFilter {
    return { ...this.filter };
  }

  static buildWhereClause(filter: NotificationFilter): Prisma.NotificationWhereInput {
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

  static buildCreateArgs(data: CreateNotificationRequestDTO) {
    return {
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
        metadata: data.metadata ? (data.metadata as Prisma.InputJsonValue) : Prisma.JsonNull,
      },
    } satisfies Prisma.NotificationCreateArgs;
  }

  static buildFindByIdArgs(id: string) {
    return {
      where: { id },
    } satisfies Prisma.NotificationFindUniqueArgs;
  }

  static buildPaginateArgs(params: PaginateNotificationsRequestDTO) {
    const where = NotificationQueryBuilder.buildWhereClause(params.filter);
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

    return {
      findManyArgs: {
        where,
        include,
        orderBy: [{ createdAt: "desc" as const }, { id: "desc" as const }],
        skip,
        take: params.limit,
      } satisfies Prisma.NotificationFindManyArgs,
      totalCountArgs: { where } satisfies Prisma.NotificationCountArgs,
      unreadCountArgs: { where: unreadWhere } satisfies Prisma.NotificationCountArgs,
    };
  }

  static buildUpdateArgs(id: string, data: UpdateNotificationRequestDTO) {
    return {
      where: { id },
      data: {
        ...(typeof data.isRead === "boolean" ? { isRead: data.isRead } : {}),
        ...(data.readAt !== undefined ? { readAt: data.readAt } : {}),
        ...(data.waStatus !== undefined ? { waStatus: data.waStatus } : {}),
        ...(data.waMessageId !== undefined ? { waMessageId: data.waMessageId } : {}),
        ...(data.waError !== undefined ? { waError: data.waError } : {}),
        ...(data.waAttempts !== undefined ? { waAttempts: data.waAttempts } : {}),
        ...(data.waNextRetryAt !== undefined ? { waNextRetryAt: data.waNextRetryAt } : {}),
      },
    } satisfies Prisma.NotificationUpdateArgs;
  }

  static buildMarkAllAsReadArgs(userId: string) {
    return {
      where: {
        userId,
        isRead: false,
        deletedAt: null,
      },
      data: {
        isRead: true,
        readAt: new Date(),
      },
    } satisfies Prisma.NotificationUpdateManyArgs;
  }

  static buildSoftDeleteArgs(id: string) {
    return {
      where: { id },
      data: {
        deletedAt: new Date(),
      },
    } satisfies Prisma.NotificationUpdateArgs;
  }

  static buildRestoreArgs(id: string) {
    return {
      where: { id },
      data: {
        deletedAt: null,
      },
    } satisfies Prisma.NotificationUpdateArgs;
  }

  static buildFindRecipientsByRolesArgs(params: {
    readonly roles: readonly UserRole[];
    readonly mosqueId?: string;
  }) {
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
      return null;
    }

    return {
      where: {
        status: "AKTIF",
        OR: roleConditions,
      },
      select: NOTIFICATION_RECIPIENT_SELECT,
    } satisfies Prisma.UserFindManyArgs;
  }

  static buildFindRecipientsByIdsArgs(userIds: readonly string[]) {
    const uniqueIds = Array.from(
      new Set(userIds.map((id) => id.trim()).filter((id) => id.length > 0)),
    );

    if (uniqueIds.length === 0) {
      return null;
    }

    return {
      where: {
        id: { in: uniqueIds },
      },
      select: NOTIFICATION_RECIPIENT_SELECT,
    } satisfies Prisma.UserFindManyArgs;
  }

  static buildFindPendingWhatsAppDeliveriesArgs(params: {
    readonly limit: number;
    readonly maxAttempts: number;
    readonly now?: Date;
  }) {
    const now = params.now ?? new Date();
    const safeLimit = Math.max(1, Math.min(200, Math.floor(params.limit)));
    const safeMaxAttempts = Math.max(1, Math.floor(params.maxAttempts));

    return {
      where: {
        deletedAt: null,
        channel: { in: ["WHATSAPP", "BOTH"] },
        waStatus: "PENDING",
        waAttempts: { lt: safeMaxAttempts },
        OR: [{ waNextRetryAt: null }, { waNextRetryAt: { lte: now } }],
      },
      include: NOTIFICATION_PENDING_WA_INCLUDE,
      orderBy: [{ createdAt: "asc" as const }, { id: "asc" as const }],
      take: safeLimit,
    } satisfies Prisma.NotificationFindManyArgs;
  }
}
