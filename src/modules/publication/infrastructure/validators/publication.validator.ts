import { z } from "zod";
import { PublicationStatus } from "@/libs/enums";
import { PUBLICATION_RULES } from "@/modules/publication/domain/entities/PublicationEntity";

export const publicationIdParamSchema = z.object({
    id: z.string().uuid("Format ID tidak valid."),
});

export const publicationListQuerySchema = z.object({
    search: z.string().trim().max(120).optional(),
    status: z.nativeEnum(PublicationStatus).optional(),
    mosqueId: z.string().uuid("Format ID masjid tidak valid.").optional(),
    overdueOnly: z
        .enum(["true", "false"])
        .transform((val) => val === "true")
        .optional(),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const submitPublicationFormSchema = z.object({
    mosqueId: z.string().uuid("Masjid wajib dipilih dengan ID yang valid."),
    chronology: z
        .string()
        .trim()
        .min(
            PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH,
            `Deskripsi kronologi minimal ${PUBLICATION_RULES.MIN_CHRONOLOGY_LENGTH} karakter.`,
        )
        .max(
            PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH,
            `Deskripsi kronologi maksimal ${PUBLICATION_RULES.MAX_CHRONOLOGY_LENGTH} karakter.`,
        ),
});

export const reviewPublicationBodySchema = z
    .object({
        decision: z.enum(["DISETUJUI", "DITOLAK"], {
            message: "Keputusan harus berupa DISETUJUI atau DITOLAK.",
        }),
        reviewNotes: z.string().trim().max(2000).optional(),
    })
    .superRefine((data, ctx) => {
        if (
            data.decision === "DITOLAK" &&
            (!data.reviewNotes || data.reviewNotes.trim().length < 10)
        ) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ["reviewNotes"],
                message: "Alasan penolakan wajib diisi minimal 10 karakter.",
            });
        }
    });