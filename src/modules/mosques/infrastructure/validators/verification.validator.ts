import { z } from "zod";
import { AccountStatus, PublicationStatus, VerificationStatus } from "@/libs/enums";

export const adminRecommendationSchema = z.object({
  decision: z.enum([VerificationStatus.DIREKOMENDASIKAN, VerificationStatus.PERLU_REVISI]),
  notes: z.string().trim().min(1, "Catatan pemeriksaan wajib diisi").max(1000),
});

export const superAdminVerificationSchema = z.object({
  decision: z.enum([
    VerificationStatus.TERVERIFIKASI,
    VerificationStatus.PERLU_REVISI,
    VerificationStatus.DITOLAK,
  ]),
  notes: z.string().trim().max(1000).default(""),
});

export const superAdminPublicationSchema = z.object({
  decision: z.enum([PublicationStatus.DISETUJUI, PublicationStatus.DITOLAK]),
  notes: z.string().trim().min(1, "Catatan publikasi wajib diisi").max(1000),
});

export const decideRegistrationSchema = z.object({
  userId: z.string().uuid("ID pengguna tidak valid"),
  decision: z.enum([AccountStatus.AKTIF, AccountStatus.DITOLAK]),
  notes: z.string().trim().max(1000).default(""),
});

export const listRegistrationsQuerySchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z.string().trim().max(40).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});
