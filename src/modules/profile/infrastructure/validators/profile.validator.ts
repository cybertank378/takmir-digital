import { z } from "zod";

export const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_AVATAR_MIME_TYPES = new Set<string>([
    "image/jpeg",
    "image/png",
    "image/webp",
]);

function isValidAvatarValue(value: string): boolean {
    const trimmed = value.trim();
    if (!trimmed) {
        return false;
    }
    if (trimmed.startsWith("/")) {
        return true;
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
    } catch {
        // Mendukung storage key relatif di object storage (misal: avatars/user-123/abc.webp)
        return /^[a-zA-Z0-9._/-]+$/.test(trimmed) && !trimmed.includes("..");
    }
}

const avatarSchema = z
    .string()
    .trim()
    .max(500)
    .refine(isValidAvatarValue, "Nilai atau URL avatar tidak valid");

/**
 * Schema validasi update profil pengguna.
 * Field `role` dan `username` tidak diizinkan (`.strict()`) agar tetap read-only.
 * Field `email` diizinkan untuk diperbarui.
 */
export const updateProfileSchema = z
    .object({
        name: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(150).optional(),
        email: z.string().trim().email("Format email tidak valid").max(255).optional(),
        phone: z.string().trim().max(32).nullable().optional(),
        avatar: avatarSchema.nullable().optional(),
    })
    .strict();

export const createProfileSchema = z
    .object({
        userId: z.string().trim().min(1),
        code: z.string().trim().min(3).max(32),
        name: z.string().trim().min(2).max(150),
        email: z.string().trim().email().max(255),
        username: z.string().trim().min(2).max(64).nullable().optional(),
        phone: z.string().trim().max(32).nullable().optional(),
        avatar: avatarSchema.nullable().optional(),
    })
    .strict();

export const uploadAvatarSchema = z.object({
    fileName: z.string().trim().min(1, "Nama file avatar wajib ada").max(255),
    mimeType: z
        .string()
        .trim()
        .refine(
            (mime) => ALLOWED_AVATAR_MIME_TYPES.has(mime),
            "Format avatar harus berupa JPG, PNG, atau WebP.",
        ),
    size: z
        .number()
        .int()
        .positive("Ukuran file avatar tidak valid")
        .max(MAX_AVATAR_SIZE_BYTES, "Ukuran file avatar maksimal 2 MB."),
});

export function validateAvatarFile(file: File): {
    readonly ok: boolean;
    readonly message?: string;
} {
    const parsed = uploadAvatarSchema.safeParse({
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
    });

    if (!parsed.success) {
        return {
            ok: false,
            message: parsed.error.issues[0]?.message ?? "File avatar tidak valid.",
        };
    }

    return { ok: true };
}

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type CreateProfileInput = z.infer<typeof createProfileSchema>;
export type UploadAvatarInput = z.infer<typeof uploadAvatarSchema>;