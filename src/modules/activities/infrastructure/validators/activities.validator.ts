import { z } from "zod";

export const activitySectionCodeSchema = z.enum(["A", "B", "C", "D", "E", "F", "G"]);

export const saveActivitySectionSchema = z.object({
  mosqueId: z.string().uuid().optional(),
  sectionCode: activitySectionCodeSchema.optional(),
  answers: z
    .array(
      z.object({
        questionCode: z.string().trim().min(2).max(16),
        answer: z.boolean(),
        notes: z.string().trim().max(500).optional().nullable(),
      }),
    )
    .min(1, "Minimal satu jawaban harus dikirim")
    .max(28),
});
