import { z } from "zod";
import { MASTER_DATA_ENTITIES } from "@/modules/master-data/domain/types/MasterDataTypes";

export const masterDataEntitySchema = z.enum(MASTER_DATA_ENTITIES);

export const regionTypeSchema = z.enum(["DISTRICT", "SUB_DISTRICT"]);
export const activitySectionCodeSchema = z.enum(["A", "B", "C", "D", "E", "F", "G"]);

export const listMasterDataQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  search: z.string().trim().max(120).optional(),
  status: z.enum(["all", "active", "inactive"]).optional(),
  regionType: regionTypeSchema.optional(),
  districtCode: z.string().trim().max(16).optional(),
  category: z.string().trim().max(100).optional(),
  sectionCode: activitySectionCodeSchema.optional(),
  referenceType: z.string().trim().max(64).optional(),
});

export const createRegionSchema = z
  .object({
    regionType: regionTypeSchema,
    code: z
      .string()
      .trim()
      .min(2, "Kode wilayah minimal 2 karakter")
      .max(16, "Kode wilayah maksimal 16 karakter"),
    name: z
      .string()
      .trim()
      .min(2, "Nama wilayah minimal 2 karakter")
      .max(100, "Nama wilayah maksimal 100 karakter"),
    districtCode: z.string().trim().max(16).optional(),
    isActive: z.boolean().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.regionType === "SUB_DISTRICT" && !val.districtCode?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["districtCode"],
        message: "Kode kecamatan wajib diisi untuk kelurahan.",
      });
    }
  });

export const updateRegionSchema = z.object({
  regionType: regionTypeSchema.optional(),
  name: z
    .string()
    .trim()
    .min(2, "Nama wilayah minimal 2 karakter")
    .max(100, "Nama wilayah maksimal 100 karakter")
    .optional(),
  districtCode: z.string().trim().min(2).max(16).optional(),
  isActive: z.boolean().optional(),
});

export const createFacilityMasterSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, "Kode fasilitas minimal 2 karakter")
    .max(64, "Kode fasilitas maksimal 64 karakter"),
  category: z
    .string()
    .trim()
    .min(2, "Kategori minimal 2 karakter")
    .max(100, "Kategori maksimal 100 karakter"),
  name: z
    .string()
    .trim()
    .min(2, "Nama fasilitas minimal 2 karakter")
    .max(150, "Nama fasilitas maksimal 150 karakter"),
  defaultUnit: z
    .string()
    .trim()
    .min(1, "Satuan default wajib diisi")
    .max(32, "Satuan default maksimal 32 karakter"),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const updateFacilityMasterSchema = z.object({
  code: z.string().trim().min(2).max(64).optional(),
  category: z.string().trim().min(2).max(100).optional(),
  name: z.string().trim().min(2).max(150).optional(),
  defaultUnit: z.string().trim().min(1).max(32).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const createActivityIndicatorSchema = z.object({
  sectionCode: activitySectionCodeSchema,
  sectionTitle: z
    .string()
    .trim()
    .min(2, "Judul bidang wajib diisi")
    .max(150, "Judul bidang maksimal 150 karakter"),
  questionCode: z
    .string()
    .trim()
    .min(2, "Kode pertanyaan minimal 2 karakter")
    .max(16, "Kode pertanyaan maksimal 16 karakter"),
  label: z.string().trim().min(5, "Label indikator minimal 5 karakter").max(1000),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const updateActivityIndicatorSchema = z.object({
  sectionCode: activitySectionCodeSchema.optional(),
  sectionTitle: z.string().trim().min(2).max(150).optional(),
  questionCode: z.string().trim().min(2).max(16).optional(),
  label: z.string().trim().min(5).max(1000).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
});

export const createReferenceItemSchema = z.object({
  type: z
    .string()
    .trim()
    .min(2, "Tipe referensi minimal 2 karakter")
    .max(64, "Tipe referensi maksimal 64 karakter"),
  code: z
    .string()
    .trim()
    .min(1, "Kode referensi wajib diisi")
    .max(64, "Kode referensi maksimal 64 karakter"),
  label: z
    .string()
    .trim()
    .min(1, "Label referensi wajib diisi")
    .max(150, "Label referensi maksimal 150 karakter"),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const updateReferenceItemSchema = z.object({
  type: z.string().trim().min(2).max(64).optional(),
  code: z.string().trim().min(1).max(64).optional(),
  label: z.string().trim().min(1).max(150).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  isActive: z.boolean().optional(),
  metadata: z.record(z.string(), z.unknown()).nullable().optional(),
});

export const createSchemasByEntity = {
  regions: createRegionSchema,
  "facility-masters": createFacilityMasterSchema,
  "activity-indicators": createActivityIndicatorSchema,
  references: createReferenceItemSchema,
} as const;

export const updateSchemasByEntity = {
  regions: updateRegionSchema,
  "facility-masters": updateFacilityMasterSchema,
  "activity-indicators": updateActivityIndicatorSchema,
  references: updateReferenceItemSchema,
} as const;
