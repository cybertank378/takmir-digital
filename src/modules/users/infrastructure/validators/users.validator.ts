import { z } from "zod";
import { AccountStatus, UserRole } from "@/libs/enums";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSWORD_DIGIT_REGEX,
  PASSWORD_SPECIAL_CHAR_REGEX,
  PASSWORD_UPPERCASE_REGEX,
} from "@/modules/users/domain/value-objects/PlainPassword";

function createAdminPasswordSchema(label = "Password") {
  return z
    .string()
    .min(MIN_PASSWORD_LENGTH, `${label} minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, `${label} maksimal ${MAX_PASSWORD_LENGTH} karakter`)
    .regex(PASSWORD_UPPERCASE_REGEX, `${label} wajib mengandung minimal 1 huruf besar`)
    .regex(PASSWORD_DIGIT_REGEX, `${label} wajib mengandung minimal 1 angka`)
    .regex(PASSWORD_SPECIAL_CHAR_REGEX, `${label} wajib mengandung minimal 1 karakter spesial`);
}

export const userRoleSchema = z.nativeEnum(UserRole);

export const accountStatusSchema = z.nativeEnum(AccountStatus);

export const userFiltersSchema = z.object({
  search: z.string().trim().max(100).optional(),
  role: userRoleSchema.optional(),
  status: accountStatusSchema.optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const adminCreateUserSchema = z
  .object({
    name: z.string().trim().min(2, "Nama wajib diisi minimal 2 karakter").max(150),
    email: z.string().trim().email("Format email tidak valid"),
    username: z
      .string()
      .trim()
      .regex(/^[a-zA-Z0-9._-]{4,30}$/, "Username harus 4–30 karakter alfanumerik/._-"),
    phone: z.string().trim().max(32).optional().nullable(),
    password: createAdminPasswordSchema("Password"),
    role: userRoleSchema,
    status: accountStatusSchema.default(AccountStatus.AKTIF),
    mosqueId: z.string().uuid("Format ID Masjid tidak valid").optional().nullable(),
    districtCode: z.string().trim().max(16).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.role === UserRole.ADMIN_LTMNU && !data.districtCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["districtCode"],
        message: "Kecamatan tanggung jawab wajib dipilih untuk peran ADMIN_LTMNU",
      });
    }
  });

export const adminUpdateUserSchema = z
  .object({
    name: z.string().trim().min(2, "Nama wajib diisi minimal 2 karakter").max(150),
    phone: z.string().trim().max(32).optional().nullable(),
    password: createAdminPasswordSchema("Password baru").optional().or(z.literal("")),
    role: userRoleSchema,
    status: accountStatusSchema,
    mosqueId: z.string().uuid("Format ID Masjid tidak valid").optional().nullable(),
    districtCode: z.string().trim().max(16).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.role === UserRole.ADMIN_LTMNU && !data.districtCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["districtCode"],
        message: "Kecamatan tanggung jawab wajib dipilih untuk peran ADMIN_LTMNU",
      });
    }
  });

export const deleteUserIdSchema = z.object({
  id: z.string().trim().min(1, "ID pengguna wajib diisi"),
});
