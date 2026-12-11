export class NotificationCode {
    private readonly value: string;

    private constructor(value: string) {
        this.value = value;
    }

    static create(raw?: string | null): NotificationCode {
        const trimmed = raw?.trim().toUpperCase();
        if (trimmed) {
            if (!/^NTF-[A-Z0-9-]+$/.test(trimmed)) {
                throw new Error("Format kode notifikasi tidak valid. Gunakan awalan NTF-.");
            }
            return new NotificationCode(trimmed);
        }

        const uniqueSuffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
        return new NotificationCode(`NTF-${uniqueSuffix}`);
    }

    toString(): string {
        return this.value;
    }
}