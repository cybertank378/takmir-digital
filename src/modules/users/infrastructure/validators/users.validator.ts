import { z } from "zod";
import { AccountStatus, UserRole } from "@/libs/enums";

export const userRoleSchema = z.nativeEnum(UserRole);

export const accountStatusSchema = z.nativeEnum(AccountStatus);

export const userFiltersSchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
  status: accountStatusSchema.optional(),
});

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi minimal 2 karakter").max(150),
  email: z.string().trim().email("Format email tidak valid"),
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9._-]{4,30}$/, "Username harus 4–30 karakter alfanumerik/._-"),
  phone: z.string().trim().max(32).optional().nullable(),
  password: z
    .string()
    .min(12, "Password minimal 12 karakter")
    .max(128, "Password maksimal 128 karakter"),
  role: userRoleSchema,
  status: accountStatusSchema.default(AccountStatus.AKTIF),
  mosqueId: z.string().uuid("Format ID Masjid tidak valid").optional().nullable(),
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi minimal 2 karakter").max(150),
  phone: z.string().trim().max(32).optional().nullable(),
  password: z
    .string()
    .min(12, "Password baru minimal 12 karakter")
    .max(128, "Password maksimal 128 karakter")
    .optional()
    .or(z.literal("")),
  role: userRoleSchema,
  status: accountStatusSchema,
  mosqueId: z.string().uuid("Format ID Masjid tidak valid").optional().nullable(),
});

export const deleteUserIdSchema = z.object({
  id: z.string().trim().min(1, "ID pengguna wajib diisi"),
});