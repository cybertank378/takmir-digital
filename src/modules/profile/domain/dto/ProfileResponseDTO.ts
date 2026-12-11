export interface ProfileResponseDTO {
    readonly id: string;
    readonly userId: string;
    readonly code: string;
    readonly name: string;
    readonly email: string;
    readonly username: string | null;
    readonly phone: string | null;
    readonly avatar: string | null;
    readonly role: string;
    readonly status: string | null;
    readonly mosqueId: string | null;
    readonly createdAt: string;
    readonly updatedAt: string;
}