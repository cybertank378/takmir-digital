import { z } from "zod";
import { DocumentCategory, WorshipPlaceType } from "@/libs/enums";

export const documentCategorySchema = z.nativeEnum(DocumentCategory);

const step1Schema = z.object({
  step: z.literal(1),
  name: z.string().trim().min(3, "Nama masjid minimal 3 karakter").max(200),
  popularName: z.string().trim().max(200).optional().nullable(),
  type: z.nativeEnum(WorshipPlaceType),
  foundedYear: z.coerce
    .number()
    .int()
    .min(1800, "Tahun berdiri tidak valid")
    .max(2100, "Tahun berdiri tidak valid")
    .optional()
    .nullable(),
  simasRegistered: z.boolean(),
  simasNumber: z.string().trim().max(64).optional().nullable(),
  shortDescription: z.string().trim().max(2000).optional().nullable(),
  districtCode: z.string().trim().min(1, "Kecamatan wajib dipilih"),
  subDistrictCode: z.string().trim().min(1, "Kelurahan wajib dipilih"),
  fullAddress: z.string().trim().min(5, "Alamat lengkap wajib diisi").max(500),
  postalCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Kode pos harus 5 digit angka")
    .optional()
    .nullable()
    .or(z.literal("")),
  googleMapsUrl: z.string().trim().max(500).optional().nullable(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  phone: z.string().trim().max(32).optional().nullable(),
  email: z
    .string()
    .trim()
    .email("Format email masjid tidak valid")
    .optional()
    .nullable()
    .or(z.literal("")),
  founders: z.string().trim().max(1000).optional().nullable(),
  history: z.string().trim().max(4000).optional().nullable(),
  landStatus: z.string().trim().max(100).optional().nullable(),
  landAreaSqm: z.coerce.number().nonnegative().optional().nullable(),
  buildingStatus: z.string().trim().max(100).optional().nullable(),
  aiwCertificateNumber: z.string().trim().max(100).optional().nullable(),
});

const step2Schema = z.object({
  step: z.literal(2),
  keNuanIdentity: z.string().trim().min(1, "Identitas Ke-NU-an wajib dipilih").max(120),
  strukturNu: z.array(z.string().trim().min(1)).default([]),
  amaliahAswaja: z.array(z.string().trim().min(1)).min(1, "Pilih minimal satu amaliah Aswaja"),
  tradisiKegiatan: z.array(z.string().trim().min(1)).default([]),
  fiqhMadzhab: z.string().trim().max(120).optional().nullable(),
  aqidahGuideline: z.string().trim().max(120).optional().nullable(),
  tasawufReference: z.string().trim().max(120).optional().nullable(),
});

const step3Schema = z.object({
  step: z.literal(3),
  typology: z.string().trim().min(1, "Tipologi masjid wajib dipilih").max(120),
  capacity: z.coerce.number().int().min(1, "Kapasitas jamaah minimal 1 orang").max(100000),
  karakteristikLingkungan: z
    .array(z.string().trim().min(1))
    .min(1, "Pilih minimal satu karakteristik lingkungan"),
  fungsiUtama: z.array(z.string().trim().min(1)).default([]),
});

const step5Schema = z.object({
  step: z.literal(5),
  socialMedia: z
    .array(
      z.object({
        platform: z.string().trim().min(1).max(32),
        handleOrUrl: z.string().trim().max(255),
      }),
    )
    .max(10),
});

export const saveMosqueStepSchema = z.discriminatedUnion("step", [
  step1Schema,
  step2Schema,
  step3Schema,
  step5Schema,
]);
