import { z } from "zod";

export const publicMosqueCodeParamSchema = z.object({
    code: z
        .string()
        .trim()
        .min(3, "Kode masjid minimal 3 karakter")
        .max(64, "Kode masjid terlalu panjang")
        .regex(/^[A-Za-z0-9._-]+$/, "Format kode masjid tidak valid"),
});

export type PublicMosqueCodeParam = z.infer<typeof publicMosqueCodeParamSchema>;