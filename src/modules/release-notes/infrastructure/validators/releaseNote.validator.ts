import { z } from "zod";

const highlightItemSchema = z
  .string()
  .trim()
  .min(3, "Setiap poin pembaruan minimal 3 karakter")
  .max(240, "Setiap poin pembaruan maksimal 240 karakter");

export const createReleaseNoteSchema = z.object({
  version: z
    .string()
    .trim()
    .min(1, "Versi wajib diisi")
    .max(32, "Versi maksimal 32 karakter")
    .regex(/^[a-zA-Z0-9._-]+$/, "Versi hanya boleh berisi huruf, angka, titik, strip, atau _"),
  title: z
    .string()
    .trim()
    .min(3, "Judul minimal 3 karakter")
    .max(200, "Judul maksimal 200 karakter"),
  highlights: z
    .array(highlightItemSchema)
    .min(1, "Minimal 1 poin pembaruan wajib diisi")
    .max(15, "Maksimal 15 poin pembaruan"),
  isActive: z.boolean().optional(),
  publishedAt: z.coerce.date().optional(),
});

export const updateReleaseNoteSchema = z
  .object({
    version: z
      .string()
      .trim()
      .min(1, "Versi wajib diisi")
      .max(32, "Versi maksimal 32 karakter")
      .regex(/^[a-zA-Z0-9._-]+$/, "Versi hanya boleh berisi huruf, angka, titik, strip, atau _")
      .optional(),
    title: z
      .string()
      .trim()
      .min(3, "Judul minimal 3 karakter")
      .max(200, "Judul maksimal 200 karakter")
      .optional(),
    highlights: z
      .array(highlightItemSchema)
      .min(1, "Minimal 1 poin pembaruan wajib diisi")
      .max(15, "Maksimal 15 poin pembaruan")
      .optional(),
    isActive: z.boolean().optional(),
    publishedAt: z.coerce.date().optional(),
  })
  .refine(
    (val) =>
      val.version !== undefined ||
      val.title !== undefined ||
      val.highlights !== undefined ||
      val.isActive !== undefined ||
      val.publishedAt !== undefined,
    { message: "Minimal satu field harus diubah" },
  );

export const releaseNoteIdParamSchema = z.object({
  id: z.string().uuid("ID catatan rilis tidak valid"),
});
