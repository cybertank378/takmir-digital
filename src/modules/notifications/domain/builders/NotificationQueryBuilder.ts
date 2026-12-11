// src/modules/notifications/domain/builders/NotificationQueryBuilder.ts
import type { NotificationFilter } from "@/modules/notifications/domain/types/NotificationFilter";

export interface NormalizedNotificationQuery {
    readonly page: number;
    readonly pageSize: number;
    readonly offset: number;
    readonly filter: {
        readonly search: string;
        readonly eventType?: NotificationFilter["eventType"];
        readonly channel?: NotificationFilter["channel"];
        readonly status?: NotificationFilter["status"];
        readonly targetRole?: NotificationFilter["targetRole"];
        readonly mosqueId?: string;
        readonly includeDeleted: boolean;
    };
}

export class NotificationQueryBuilder {
    private page = 1;
    private pageSize = 10;
    private filter: NotificationFilter = {
        includeDeleted: false,
    };

    withPagination(page?: number, pageSize?: number): this {
        const safePage =
            typeof page === "number" && Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
        const safeSize =
            typeof pageSize === "number" && Number.isFinite(pageSize) && pageSize > 0
                ? Math.min(Math.floor(pageSize), 100)
                : 10;

        this.page = safePage;
        this.pageSize = safeSize;
        return this;
    }

    withFilter(filter: NotificationFilter): this {
        this.filter = {
            ...this.filter,
            ...filter,
        };
        return this;
    }

    build(): NormalizedNotificationQuery {
        const trimmedMosqueId = this.filter.mosqueId?.trim();
        return {
            page: this.page,
            pageSize: this.pageSize,
            offset: (this.page - 1) * this.pageSize,
            filter: {
                search: (this.filter.search ?? "").trim().toLowerCase(),
                eventType: this.filter.eventType,
                channel: this.filter.channel,
                status: this.filter.status,
                targetRole: this.filter.targetRole,
                mosqueId: trimmedMosqueId ? trimmedMosqueId : undefined,
                includeDeleted: Boolean(this.filter.includeDeleted),
            },
        };
    }
}