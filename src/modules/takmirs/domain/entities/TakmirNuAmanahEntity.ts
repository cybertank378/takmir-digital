import { err, ok, type Result } from "@/core/base/Result";
import { ValidationError } from "@/core/errors/ValidationError";
import type { AddTakmirNuAmanahInput } from "@/modules/takmirs/domain/types/TakmirTypes";

export function validateTakmirNuAmanahInput(
  input: AddTakmirNuAmanahInput,
): Result<AddTakmirNuAmanahInput, ValidationError> {
  const fieldErrors: Record<string, string[]> = {};

  if (!input.orgName.trim()) {
    fieldErrors.orgName = ["Nama organisasi wajib dipilih"];
  }
  if (!input.orgLevel.trim()) {
    fieldErrors.orgLevel = ["Tingkat kepengurusan wajib dipilih"];
  }
  if (!input.position.trim()) {
    fieldErrors.position = ["Jabatan pada organisasi wajib diisi"];
  }

  // Domain invariant: Tingkat Ranting hanya valid untuk organisasi NU, bukan Banom/Lembaga
  if (input.orgType !== "NU" && input.orgLevel.trim().toLowerCase() === "ranting") {
    fieldErrors.orgLevel = [
      "Tingkat kepengurusan Ranting hanya berlaku untuk Pengurus NU, bukan Banom/Lembaga",
    ];
  }

  if (Object.keys(fieldErrors).length > 0) {
    return err(new ValidationError("Data amanah NU tidak valid", fieldErrors));
  }

  return ok({
    ...input,
    orgName: input.orgName.trim(),
    orgLevel: input.orgLevel.trim(),
    position: input.position.trim(),
    servicePeriod: input.servicePeriod?.trim() || null,
    notes: input.notes?.trim() || null,
  });
}
