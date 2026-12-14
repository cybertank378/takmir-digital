import type {
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    UserRole,
} from "@/libs/enums";
import type { NotificationFilter } from "@/modules/notifications/domain/types/NotificationFilter";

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
}