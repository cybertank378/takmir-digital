import { z } from "zod";
import { PapanisasiStatus } from "@/libs/enums";
import { PAPANISASI_RULES } from "@/modules/papanisasi/domain/entities/PapanisasiEntity";

export const papanisasiIdParamSchema = z.object({
  id: z.string().uuid("ID pengajuan papanisasi tidak valid."),
});

export const paginatePapanisasisQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
  search: z.string().trim().max(120).optional(),
  status: z.nativeEnum(PapanisasiStatus).optional(),
  mosqueId: z.string().uuid("ID masjid tidak valid.").optional(),
});

export const createPapanisasiFieldsSchema = z.object({
  mosqueId: z.string().uuid("Masjid wajib dipilih dengan ID yang valid."),
  positionDescription: z
    .string()
    .trim()
    .min(
      PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH,
      `Keterangan posisi penempatan plang minimal ${PAPANISASI_RULES.MIN_DESCRIPTION_LENGTH} karakter.`,
    )
    .max(
      PAPANISASI_RULES.MAX_DESCRIPTION_LENGTH,
      `Keterangan posisi penempatan plang maksimal ${PAPANISASI_RULES.MAX_DESCRIPTION_LENGTH} karakter.`,
    ),
});

export const reviewPapanisasiBodySchema = z
  .object({
    decision: z.enum(["DISETUJUI", "PERLU_REVISI", "DITOLAK"]),
    reviewNotes: z.string().trim().max(1_000).optional(),
  })
  .superRefine((data, ctx) => {
    if (
      (data.decision === "PERLU_REVISI" || data.decision === "DITOLAK") &&
      (!data.reviewNotes ||
        data.reviewNotes.trim().length < PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["reviewNotes"],
        message: `Catatan wajib diisi minimal ${PAPANISASI_RULES.MIN_REVIEW_NOTES_LENGTH} karakter.`,
      });
    }
  });
