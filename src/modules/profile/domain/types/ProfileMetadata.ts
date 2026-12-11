export interface ProfileMetadata {
    readonly createdAt: Date;
    readonly updatedAt: Date;
    readonly deletedAt?: Date | null;
}