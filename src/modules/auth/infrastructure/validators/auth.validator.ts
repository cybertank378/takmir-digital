import { z } from "zod";
import { WorshipPlaceType } from "@/libs/enums";

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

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
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, `Password maksimal ${MAX_PASSWORD_LENGTH} karakter`),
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
  password: z.string().min(1, "Password wajib diisi").max(MAX_PASSWORD_LENGTH),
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
  newPassword: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, `Password maksimal ${MAX_PASSWORD_LENGTH} karakter`),
  confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Password saat ini wajib diisi").max(MAX_PASSWORD_LENGTH),
  newPassword: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password baru minimal ${MIN_PASSWORD_LENGTH} karakter`)
    .max(MAX_PASSWORD_LENGTH, `Password maksimal ${MAX_PASSWORD_LENGTH} karakter`),
  confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
});
