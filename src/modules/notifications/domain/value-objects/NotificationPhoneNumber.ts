export class NotificationPhoneNumber {
    private readonly normalized: string;

    private constructor(normalized: string) {
        this.normalized = normalized;
    }

    static create(raw: string): NotificationPhoneNumber | null {
        const digits = raw.replace(/\D/g, "");
        if (!digits) return null;

        if (digits.startsWith("08") && digits.length >= 10 && digits.length <= 14) {
            return new NotificationPhoneNumber(`62${digits.slice(1)}`);
        }

        if (digits.startsWith("628") && digits.length >= 11 && digits.length <= 15) {
            return new NotificationPhoneNumber(digits);
        }

        if (digits.startsWith("8") && digits.length >= 9 && digits.length <= 13) {
            return new NotificationPhoneNumber(`62${digits}`);
        }

        return null;
    }

    get value(): string {
        return this.normalized;
    }

    toString(): string {
        return this.normalized;
    }
}