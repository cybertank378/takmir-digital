import { z } from "zod";
import { NuOrgType } from "@/libs/enums";

export const upsertTakmirSchema = z.object({
  mosqueId: z.string().uuid().optional(),
  fullName: z.string().trim().min(2, "Nama lengkap minimal 2 karakter").max(150),
  gender: z.string().trim().max(24).optional().nullable(),
  birthPlace: z.string().trim().max(100).optional().nullable(),
  birthDate: z.coerce.date().optional().nullable(),
  lastEducation: z.string().trim().max(64).optional().nullable(),
  pesantrenEducation: z.boolean(),
  pesantrenName: z.string().trim().max(150).optional().nullable(),
  phone: z.string().trim().min(6, "No. kontak/WA wajib diisi").max(32),
  address: z.string().trim().max(500).optional().nullable(),
  primaryRole: z.string().trim().min(2, "Jabatan utama wajib diisi").max(100),
  bidang: z.array(z.string().trim().min(1)).default([]),
  additionalTasks: z.string().trim().max(500).optional().nullable(),
  servicePeriod: z.string().trim().max(64).optional().nullable(),
  isActive: z.boolean().default(true),
  competencies: z.array(z.string().trim().min(1)).default([]),
});

export const addNuAmanahSchema = z.object({
  mosqueId: z.string().uuid().optional(),
  takmirId: z.string().uuid("Takmir wajib dipilih"),
  orgType: z.nativeEnum(NuOrgType),
  orgName: z.string().trim().min(1, "Nama organisasi wajib dipilih").max(120),
  orgLevel: z.string().trim().min(1, "Tingkat kepengurusan wajib dipilih").max(64),
  position: z.string().trim().min(1, "Jabatan wajib diisi").max(120),
  servicePeriod: z.string().trim().max(64).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});
