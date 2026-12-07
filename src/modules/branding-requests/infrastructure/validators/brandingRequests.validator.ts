import { z } from "zod";
import { BrandingRequestStatus, BrandingRequestType } from "@/libs/enums";

export const submitBrandingRequestSchema = z.object({
  mosqueId: z.string().uuid().optional(),
  type: z.nativeEnum(BrandingRequestType),
  notes: z.string().trim().max(1000).optional().nullable(),
});

export const processBrandingRequestSchema = z.object({
  status: z.enum([
    BrandingRequestStatus.DIPROSES,
    BrandingRequestStatus.SELESAI,
    BrandingRequestStatus.DITOLAK,
  ]),
  adminNotes: z.string().trim().max(1000).optional().nullable(),
});
