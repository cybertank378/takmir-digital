"use client";

import { Plus } from "lucide-react";
import type { SubmitEvent } from "react";
import {
  type DomainNuOrgType,
  NU_ORG_CATALOG,
  type TakmirDTO,
} from "@/modules/takmirs/domain/types/TakmirTypes";
import { Button } from "@/shared-ui/components/Button";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

export interface AmanahFormValues {
  readonly selectedTakmirId: string;
  readonly orgType: DomainNuOrgType | "";
  readonly orgName: string;
  readonly orgLevel: string;
  readonly position: string;
  readonly servicePeriod: string;
  readonly notes: string;
}

interface AmanahFormCardProps {
  readonly takmirs: readonly TakmirDTO[];
  readonly values: AmanahFormValues;
  readonly isSaving: boolean;
  readonly onChangeField: <K extends keyof AmanahFormValues>(
    field: K,
    value: AmanahFormValues[K],
  ) => void;
  readonly onOrgTypeChange: (nextType: DomainNuOrgType | "") => void;
  readonly onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function AmanahFormCard({
  takmirs,
  values,
  isSaving,
  onChangeField,
  onOrgTypeChange,
  onSubmit,
}: AmanahFormCardProps) {
  return (
    <>
      <div className="mb-5">
        <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
          PENDATAAN AMANAH ORGANISASI
        </span>
        <h2 className="text-lg font-bold text-[#172b24]">Takmir Berkhidmah di NU</h2>
        <p className="mt-1 text-sm text-[#64748b]">
          Pilih nama dari Daftar Takmir. Data pribadi tidak perlu diisi ulang.
        </p>
      </div>

      <form onSubmit={onSubmit}>
        <div className="mb-4 rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
          <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">A. Identitas Takmir</h3>
          <SelectField
            label="Nama Takmir"
            required
            placeholder="Pilih nama dari Daftar Takmir"
            value={values.selectedTakmirId}
            onChange={(e) => onChangeField("selectedTakmirId", e.target.value)}
            options={takmirs.map((t) => ({
              value: t.id,
              label: `${t.fullName} (${t.position?.primaryRole ?? "Takmir"})`,
            }))}
          />
          <p className="mt-1.5 text-xs text-[#64748b]">
            Nama diambil dari data Daftar Takmir yang sudah terdaftar.
          </p>
        </div>

        <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
          <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">B. Amanah Organisasi NU</h3>

          <SelectField
            label="Jenis Organisasi"
            required
            placeholder="Pilih jenis organisasi"
            value={values.orgType}
            onChange={(e) => onOrgTypeChange(e.target.value as DomainNuOrgType | "")}
            options={[
              { value: "NU", label: "Pengurus NU" },
              { value: "BANOM", label: "Badan Otonom NU" },
              { value: "LEMBAGA", label: "Lembaga NU" },
            ]}
          />

          {values.orgType ? (
            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                  label="Nama Organisasi"
                  required
                  placeholder="Pilih organisasi"
                  value={values.orgName}
                  onChange={(e) => onChangeField("orgName", e.target.value)}
                  options={NU_ORG_CATALOG[values.orgType].orgNames.map((n) => ({
                    value: n,
                    label: n,
                  }))}
                />
                <SelectField
                  label="Tingkat Kepengurusan"
                  required
                  placeholder="Pilih tingkat"
                  value={values.orgLevel}
                  onChange={(e) => onChangeField("orgLevel", e.target.value)}
                  options={NU_ORG_CATALOG[values.orgType].levels.map((l) => ({
                    value: l,
                    label: l,
                  }))}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <TextField
                  label="Jabatan"
                  required
                  placeholder="Contoh: Ketua, Sekretaris, Anggota"
                  value={values.position}
                  onChange={(e) => onChangeField("position", e.target.value)}
                />
                <TextField
                  label="Masa Khidmat"
                  placeholder="Contoh: 2026-2031"
                  value={values.servicePeriod}
                  onChange={(e) => onChangeField("servicePeriod", e.target.value)}
                />
              </div>

              <TextAreaField
                label="Keterangan (opsional)"
                rows={3}
                placeholder="Keterangan tambahan"
                value={values.notes}
                onChange={(e) => onChangeField("notes", e.target.value)}
              />
            </div>
          ) : null}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
          <span className="text-xs text-[#64748b]">
            Setiap amanah dicatat sebagai data tersendiri.
          </span>
          <Button
            type="submit"
            loading={isSaving}
            leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
          >
            Tambah Amanah
          </Button>
        </div>
      </form>
    </>
  );
}
