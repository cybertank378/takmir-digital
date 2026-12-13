import {
    AccountStatus,
    BrandingRequestStatus,
    NotificationCategory,
    NotificationChannel,
    NotificationDeliveryStatus,
    PapanisasiStatus,
    PublicationStatus,
    UserRole,
    VerificationStatus,
} from "@prisma/client";
import { z } from "zod";
import type {
    CreateNotificationRequestDTO,
    PaginateNotificationsRequestDTO,
    TriggerWorkflowPhaseEventRequestDTO,
    UpdateNotificationRequestDTO,
} from "@/modules/notifications/domain/dto/NotificationRequestDTO";
import type { NotificationMetadata } from "@/modules/notifications/domain/types/NotificationMetadata";

const booleanQueryParamSchema = z.preprocess((value) => {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        const normalized = value.trim().toLowerCase();
        if (normalized === "true" || normalized === "1") return true;
        if (normalized === "false" || normalized === "0") return false;
    }
    return value;
}, z.boolean());

export const notificationMetadataSchema: z.ZodType<
    NotificationMetadata,
    z.ZodTypeDef,
    unknown
> = z.object({
    mosqueName: z.string().trim().min(1).max(200).optional(),
    ltmnuCode: z.string().trim().min(1).max(100).optional(),
    referenceId: z.string().uuid().optional(),
    phase: z
        .enum(["PHASE_1_SUBMISSION", "PHASE_2_ESCALATION", "PHASE_3_DECISION"])
        .optional(),
    serviceLabel: z.string().trim().min(1).max(120).optional(),
    verificationStatus: z.nativeEnum(VerificationStatus).optional(),
    publicationStatus: z.nativeEnum(PublicationStatus).optional(),
    papanisasiStatus: z.nativeEnum(PapanisasiStatus).optional(),
    accountStatus: z.nativeEnum(AccountStatus).optional(),
    brandingStatus: z.nativeEnum(BrandingRequestStatus).optional(),
    actionUrl: z.string().trim().max(300).optional(),
    notes: z.string().trim().max(1000).optional(),
    triggeredByUserId: z.string().uuid().optional(),
    extra: z.record(z.string(), z.unknown()).optional(),
});

export const notificationIdParamSchema = z.object({
    id: z.string().uuid("Format ID notifikasi tidak valid."),
});

export const createNotificationSchema: z.ZodType<
    CreateNotificationRequestDTO,
    z.ZodTypeDef,
    unknown
> = z.object({
    userId: z.string().uuid("Format userId tidak valid."),
    roleTarget: z.nativeEnum(UserRole).nullable().optional(),
    mosqueId: z.string().uuid("Format mosqueId tidak valid.").nullable().optional(),
    referenceId: z
        .string()
        .uuid("Format referenceId tidak valid.")
        .nullable()
        .optional(),
    category: z.nativeEnum(NotificationCategory, {
        message: "Kategori notifikasi tidak valid.",
    }),
    channel: z.nativeEnum(NotificationChannel, {
        message: "Channel notifikasi tidak valid.",
    }),
    stateCode: z
        .string()
        .trim()
        .min(1, "stateCode wajib diisi.")
        .max(64, "stateCode maksimal 64 karakter."),
    title: z
        .string()
        .trim()
        .min(1, "Judul notifikasi wajib diisi.")
        .max(200, "Judul notifikasi maksimal 200 karakter."),
    message: z
        .string()
        .trim()
        .min(1, "Pesan notifikasi wajib diisi.")
        .max(2000, "Pesan notifikasi maksimal 2000 karakter."),
    waStatus: z.nativeEnum(NotificationDeliveryStatus).optional(),
    metadata: notificationMetadataSchema.nullable().optional(),
});

export const updateNotificationSchema: z.ZodType<
    UpdateNotificationRequestDTO,
    z.ZodTypeDef,
    unknown
> = z
    .object({
        isRead: z.boolean().optional(),
        readAt: z
            .union([z.date(), z.string().datetime({ offset: true }), z.null()])
            .transform((val) => {
                if (val === null) return null;
                return val instanceof Date ? val : new Date(val);
            })
            .optional(),
        waStatus: z.nativeEnum(NotificationDeliveryStatus).optional(),
        waMessageId: z.string().trim().min(1).max(255).nullable().optional(),
        waError: z.string().trim().max(1000).nullable().optional(),
    })
    .refine(
        (data) =>
            data.isRead !== undefined ||
            data.readAt !== undefined ||
            data.waStatus !== undefined ||
            data.waMessageId !== undefined ||
            data.waError !== undefined,
        {
            message: "Minimal satu field pembaruan harus disertakan.",
        },
    );

export const paginateNotificationsQuerySchema = z
    .object({
        page: z.coerce
            .number()
            .int("Halaman harus berupa bilangan bulat.")
            .min(1, "Halaman minimal 1.")
            .default(1),
        limit: z.coerce
            .number()
            .int("Limit harus berupa bilangan bulat.")
            .min(1, "Limit minimal 1.")
            .max(100, "Limit maksimal 100.")
            .default(10),
        userId: z.string().uuid("Format userId tidak valid.").optional(),
        roleTarget: z.nativeEnum(UserRole).optional(),
        mosqueId: z.string().uuid("Format mosqueId tidak valid.").optional(),
        referenceId: z.string().uuid("Format referenceId tidak valid.").optional(),
        category: z.nativeEnum(NotificationCategory).optional(),
        channel: z.nativeEnum(NotificationChannel).optional(),
        isRead: booleanQueryParamSchema.optional(),
        waStatus: z.nativeEnum(NotificationDeliveryStatus).optional(),
        stateCode: z.string().trim().min(1).max(64).optional(),
        includeDeleted: booleanQueryParamSchema.default(false),
        search: z.string().trim().min(1).max(120).optional(),
        includeUser: booleanQueryParamSchema.optional(),
        includeMosque: booleanQueryParamSchema.optional(),
    })
    .transform(
        (raw): PaginateNotificationsRequestDTO => ({
            page: raw.page,
            limit: raw.limit,
            filter: {
                userId: raw.userId,
                roleTarget: raw.roleTarget,
                mosqueId: raw.mosqueId,
                referenceId: raw.referenceId,
                category: raw.category,
                channel: raw.channel,
                isRead: raw.isRead,
                waStatus: raw.waStatus,
                stateCode: raw.stateCode,
                includeDeleted: raw.includeDeleted,
                search: raw.search,
            },
            include:
                raw.includeUser !== undefined || raw.includeMosque !== undefined
                    ? {
                        user: raw.includeUser,
                        mosque: raw.includeMosque,
                    }
                    : undefined,
        }),
    );

export const sendWorkflowStatusBlastBodySchema = z.object({
    category: z.nativeEnum(NotificationCategory, {
        message: "Kategori notifikasi blast tidak valid.",
    }),
    channel: z.nativeEnum(NotificationChannel).default(NotificationChannel.BOTH),
    mosqueId: z.string().uuid("Format mosqueId tidak valid.").optional(),
    referenceId: z.string().uuid("Format referenceId tidak valid.").optional(),
    mosqueName: z.string().trim().min(1).max(200).optional(),
    ltmnuCode: z.string().trim().min(1).max(100).optional(),
    verificationStatus: z.nativeEnum(VerificationStatus).optional(),
    publicationStatus: z.nativeEnum(PublicationStatus).optional(),
    papanisasiStatus: z.nativeEnum(PapanisasiStatus).optional(),
    accountStatus: z.nativeEnum(AccountStatus).optional(),
    brandingStatus: z.nativeEnum(BrandingRequestStatus).optional(),
    targetRoles: z
        .array(z.nativeEnum(UserRole))
        .min(1, "Minimal pilih satu role penerima.")
        .optional(),
    notes: z.string().trim().max(1000).optional(),
    deliveryMode: z.enum(["async", "sync"]).optional(),
});

export type SendWorkflowStatusBlastBodyInput = z.infer<
    typeof sendWorkflowStatusBlastBodySchema
>;

export const triggerWorkflowPhaseBodySchema: z.ZodType<
    TriggerWorkflowPhaseEventRequestDTO,
    z.ZodTypeDef,
    unknown
> = z.object({
    phase: z.enum(
        ["PHASE_1_SUBMISSION", "PHASE_2_ESCALATION", "PHASE_3_DECISION"],
        {
            message:
                "Fase notifikasi harus PHASE_1_SUBMISSION, PHASE_2_ESCALATION, atau PHASE_3_DECISION.",
        },
    ),
    type: z.enum(["qr_code", "publikasi", "verifikasi", "papanisasi", "akun"], {
        message: "Tipe layanan notifikasi tidak valid.",
    }),
    referenceId: z.string().uuid("Format referenceId tidak valid.").optional(),
    mosqueId: z.string().uuid("Format mosqueId tidak valid.").optional(),
    mosqueName: z.string().trim().min(1).max(200).optional(),
    ltmnuCode: z.string().trim().min(1).max(100).optional(),
    serviceLabel: z.string().trim().min(1).max(120).optional(),
    submitterUserId: z.string().uuid("Format submitterUserId tidak valid.").optional(),
    decision: z
        .enum([
            "DISETUJUI",
            "TERVERIFIKASI",
            "SELESAI",
            "PERLU_REVISI",
            "DITOLAK",
            "DIPROSES",
        ])
        .optional(),
    notes: z.string().trim().max(1000).optional(),
    actionUrl: z.string().trim().max(300).optional(),
});

export const processQueueBodySchema = z.object({
    limit: z.coerce.number().int().min(1).max(200).default(50),
});

export function formatNotificationZodError(error: z.ZodError): string {
    return error.issues
        .map((issue) => {
            const path = issue.path.join(".");
            return path ? `${path}: ${issue.message}` : issue.message;
        })
        .join("; ");
}