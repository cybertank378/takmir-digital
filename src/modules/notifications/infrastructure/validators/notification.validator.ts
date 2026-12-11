import { z } from "zod";

export const createNotificationSchema = z.object({
    code: z.string().trim().optional(),
    eventType: z.enum(["NEW_REGISTRATION", "SUBMISSION_CHANGED", "APPROVAL_CHANGED"]),
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(160),
    message: z.string().trim().min(3, "Pesan minimal 3 karakter").max(2000),
    actor: z.object({
        id: z.string().trim().optional(),
        name: z.string().trim().min(1, "Nama pelaku wajib diisi"),
        role: z.string().trim().optional(),
    }),
    target: z.object({
        kind: z.enum(["REGISTRATION", "SUBMISSION", "APPROVAL"]),
        id: z.string().trim().min(1, "ID target wajib diisi"),
        mosqueId: z.string().trim().nullable().optional(),
        code: z.string().trim().nullable().optional(),
        name: z.string().trim().min(1, "Nama target wajib diisi"),
        previousStatus: z.string().trim().nullable().optional(),
        currentStatus: z.string().trim().nullable().optional(),
    }),
    targetRoles: z
        .array(z.enum(["SUPER_ADMIN", "ADMIN_LTMNU"]))
        .min(1)
        .optional(),
});

export const updateNotificationSchema = z.object({
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(160).optional(),
    message: z.string().trim().min(3, "Pesan minimal 3 karakter").max(2000).optional(),
    status: z.enum(["PENDING", "SENT_VIA_WS", "PARTIAL_FAILED", "FAILED"]).optional(),
});