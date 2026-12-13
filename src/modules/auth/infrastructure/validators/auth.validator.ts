import { z } from "zod";
import { WorshipPlaceType } from "@/libs/enums";
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  PASSWORD_DIGIT_REGEX,
  PASSWORD_SPECIAL_CHAR_REGEX,
  PASSWORD_UPPERCASE_REGEX,
} from "@/modules/users/domain/value-objects/PlainPassword";

function createPasswordSchema(label = "Password") {
  return z
    .string()
    .min(MIN_PASSWORD_LENGTH, `${label} minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, `${label} maksimal ${MAX_PASSWORD_LENGTH} karakter`)
    .regex(PASSWORD_UPPERCASE_REGEX, `${label} wajib mengandung minimal 1 huruf besar`)
    .regex(PASSWORD_DIGIT_REGEX, `${label} wajib mengandung minimal 1 angka`)
    .regex(PASSWORD_SPECIAL_CHAR_REGEX, `${label} wajib mengandung minimal 1 karakter spesial`);
}

export const registerPengurusSchema = z.object({
  managerName: z.string().trim().min(2, "Nama pengurus minimal 2 karakter").max(150),
  email: z.string().trim().email("Format email tidak valid"),
  phone: z.string().trim().min(9, "Nomor HP/WA tidak valid").max(20),
  username: z
    .string()
    .trim()
    .regex(
      /^[a-zA-Z0-9._-]{4,30}$/,
      "Username harus 4–30 karakter (huruf, angka, titik, underscore, tanda hubung)",
    ),
  password: createPasswordSchema("Password"),
  worshipPlaceType: z.nativeEnum(WorshipPlaceType),
  mosqueName: z.string().trim().min(3, "Nama masjid/musholla minimal 3 karakter").max(200),
  districtCode: z.string().trim().min(1, "Kecamatan wajib dipilih"),
  subDistrictCode: z.string().trim().min(1, "Kelurahan wajib dipilih"),
  fullAddress: z.string().trim().min(5, "Alamat lengkap wajib diisi").max(500),
});

export const verifyEmailOtpSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus berupa 6 digit angka"),
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Username atau email wajib diisi").max(255),
  password: createPasswordSchema("Password"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
});

export const resetPasswordSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "Kode OTP harus berupa 6 digit angka"),
  newPassword: createPasswordSchema("Password baru"),
  confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi").max(MAX_PASSWORD_LENGTH),
  newPassword: createPasswordSchema("Password baru"),
  confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
});
