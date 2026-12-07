import { z } from "zod";

export const facilityFiltersSchema = z.object({
  mosqueId: z.string().uuid().optional(),
  category: z.string().trim().max(100).optional(),
  unit: z.string().trim().max(32).optional(),
  search: z.string().trim().max(100).optional(),
});

export const upsertFacilitySchema = z.object({
  mosqueId: z.string().uuid().optional(),
  category: z.string().trim().min(1, "Kategori wajib dipilih").max(100),
  name: z.string().trim().min(2, "Nama fasilitas wajib diisi").max(150),
  unit: z.string().trim().min(1, "Satuan wajib dipilih").max(32),
  qty: z.coerce.number().int("Jumlah harus bilangan bulat").min(0, "Jumlah minimal 0"),
  condition: z.string().trim().max(64).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable(),
});
