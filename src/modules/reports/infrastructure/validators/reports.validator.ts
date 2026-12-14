import { z } from "zod";

export const exportReportQuerySchema = z.object({
  type: z
    .enum(["complete", "mosques", "takmirs", "facilities", "activities", "district", "status"])
    .default("complete"),
  format: z.enum(["excel", "csv", "json"]).default("excel"),
  districtCode: z.string().trim().max(32).optional(),
  districtName: z.string().trim().max(120).optional(),
  verificationStatus: z.string().trim().max(40).optional(),
  mosqueType: z.enum(["MASJID", "MUSHOLLA"]).optional(),
});

export type ExportReportQueryInput = z.infer<typeof exportReportQuerySchema>;
