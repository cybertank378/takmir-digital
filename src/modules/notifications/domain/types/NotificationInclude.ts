// src/modules/notifications/domain/types/NotificationInclude.ts
export interface NotificationInclude {
    readonly deliveries?: boolean;
    readonly actor?: boolean;
    readonly target?: boolean;
}