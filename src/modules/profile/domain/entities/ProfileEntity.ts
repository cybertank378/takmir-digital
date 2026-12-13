import { BaseEntity } from "@/core/base/BaseEntity";
import { DomainError } from "@/core/errors/DomainError";
import type { ProfileMetadata } from "@/modules/profile/domain/types/ProfileMetadata";
import type { ProfileCode } from "@/modules/profile/domain/value-objects/ProfileCode";

export interface ProfileProps {
    readonly userId: string;
    readonly code: ProfileCode;
    readonly name: string;
    readonly email: string;
    readonly username?: string | null;
    readonly phone?: string | null;
    readonly avatar?: string | null;
    readonly role: string;
    readonly status?: string | null;
    readonly mosqueId?: string | null;
    readonly metadata: ProfileMetadata;
}

export class ProfileEntity extends BaseEntity<ProfileProps> {
    private _code: ProfileCode;
    private _name: string;
    private _email: string;
    private readonly _username: string | null;
    private _phone: string | null;
    private _avatar: string | null;
    private readonly _role: string;
    private _status: string | null;
    private _mosqueId: string | null;
    private _metadata: ProfileMetadata;

    private constructor(id: string, props: ProfileProps) {
        super(id, props);
        this._code = props.code;
        this._name = props.name;
        this._email = props.email;
        this._username = props.username ?? null;
        this._phone = props.phone ?? null;
        this._avatar = props.avatar ?? null;
        this._role = props.role;
        this._status = props.status ?? null;
        this._mosqueId = props.mosqueId ?? null;
        this._metadata = props.metadata;
    }

    public static create(id: string, props: ProfileProps): ProfileEntity {
        return new ProfileEntity(id, props);
    }

    public get userId(): string {
        return this.id;
    }

    public get code(): ProfileCode {
        return this._code;
    }

    public get name(): string {
        return this._name;
    }

    public get email(): string {
        return this._email;
    }

    /** Username bersifat read-only pada entity profil. */
    public get username(): string | null {
        return this._username;
    }

    public get phone(): string | null {
        return this._phone;
    }

    public get avatar(): string | null {
        return this._avatar;
    }

    /** Role bersifat read-only pada entity profil dan tidak bisa diubah oleh pengguna. */
    public get role(): string {
        return this._role;
    }

    public get status(): string | null {
        return this._status;
    }

    public get mosqueId(): string | null {
        return this._mosqueId;
    }

    public get metadata(): ProfileMetadata {
        return this._metadata;
    }

    public updateDetails(input: {
        readonly name?: string;
        readonly email?: string;
        readonly phone?: string | null;
        readonly avatar?: string | null;
    }): void {
        if (input.name !== undefined) {
            const trimmed = input.name.trim();
            if (trimmed.length < 2) {
                throw new DomainError("INVALID_PROFILE_NAME", "Nama lengkap minimal 2 karakter.");
            }
            this._name = trimmed;
        }

        if (input.email !== undefined) {
            const normalizedEmail = input.email.trim().toLowerCase();
            const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
            if (!isValidEmail) {
                throw new DomainError("INVALID_PROFILE_EMAIL", "Format email tidak valid.");
            }
            this._email = normalizedEmail;
        }

        if (input.phone !== undefined) {
            this._phone = input.phone ? input.phone.trim() : null;
        }

        if (input.avatar !== undefined) {
            this._avatar = input.avatar ? input.avatar.trim() : null;
        }

        this._metadata = {
            ...this._metadata,
            updatedAt: new Date(),
        };
    }
}