import { BaseValueObject } from "@/core/base/BaseValueObject";
import { DomainError } from "@/core/errors/DomainError";

export class ProfileCode extends BaseValueObject<string> {
    private constructor(value: string) {
        super(value);
    }

    public static create(raw: string): ProfileCode {
        const normalized = raw.trim().toUpperCase();
        if (!/^[A-Z0-9_-]{3,32}$/.test(normalized)) {
            throw new DomainError("INVALID_PROFILE_CODE", "Format kode profil tidak valid.");
        }
        return new ProfileCode(normalized);
    }
}