"use client";

import type { RefObject, SubmitEvent } from "react";
import { Button } from "@/shared-ui/components/Button";
import Checkbox from "@/shared-ui/components/Checkbox";
import Radio from "@/shared-ui/components/Radio";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

export interface TakmirFormValues {
  readonly fullName: string;
  readonly gender: string;
  readonly birthPlace: string;
  readonly birthDate: string;
  readonly lastEducation: string;
  readonly pesantrenEducation: boolean;
  readonly pesantrenName: string;
  readonly phone: string;
  readonly address: string;
  readonly primaryRole: string;
  readonly bidang: readonly string[];
  readonly additionalTasks: string;
  readonly servicePeriod: string;
  readonly isActive: boolean;
  readonly competencies: readonly string[];
}

interface TakmirFormCardProps {
  readonly formRef: RefObject<HTMLFormElement | null>;
  readonly isEditing: boolean;
  readonly isSaving: boolean;
  readonly values: TakmirFormValues;
  readonly educationOptions: readonly string[];
  readonly roleOptions: readonly string[];
  readonly bidangOptions: readonly string[];
  readonly competencyOptions: readonly string[];
  readonly onChangeField: <K extends keyof TakmirFormValues>(
    field: K,
    value: TakmirFormValues[K],
  ) => void;
  readonly onToggleBidang: (item: string) => void;
  readonly onToggleCompetency: (item: string) => void;
  readonly onCancelEdit: () => void;
  readonly onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
}

export function TakmirFormCard({
  formRef,
  isEditing,
  isSaving,
  values,
  educationOptions,
  roleOptions,
  bidangOptions,
  competencyOptions,
  onChangeField,
  onToggleBidang,
  onToggleCompetency,
  onCancelEdit,
  onSubmit,
}: TakmirFormCardProps) {
  return (
    <form ref={formRef} onSubmit={onSubmit} className="scroll-mt-6">
      <div className="mb-5">
        <span className="mb-2 inline-block rounded-full bg-[#eaf5ef] px-2.5 py-1 text-[11px] font-extrabold text-[#16734f]">
          FORMULIR PENDATAAN
        </span>
        <h2 className="text-lg font-bold text-[#172b24]">
          {isEditing ? "Edit Data Takmir" : "Data Pribadi"}
        </h2>
        <p className="mt-1 text-sm text-[#64748b]">
          Isi identitas takmir, data yang sudah terinput ada di bagian paling bawah.
        </p>
      </div>

      {/* Block A: Data Pribadi */}
      <div className="mb-4 rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
        <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">A. Data Pribadi</h3>
        <div className="space-y-4">
          <TextField
            label="Nama Lengkap"
            required
            placeholder="Masukkan nama lengkap"
            value={values.fullName}
            onChange={(e) => onChangeField("fullName", e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              label="Jenis Kelamin"
              placeholder="Pilih jenis kelamin"
              value={values.gender}
              onChange={(e) => onChangeField("gender", e.target.value)}
              options={[
                { value: "Laki-laki", label: "Laki-laki" },
                { value: "Perempuan", label: "Perempuan" },
              ]}
            />
            <TextField
              label="Tempat Lahir"
              placeholder="Kota/kabupaten kelahiran"
              value={values.birthPlace}
              onChange={(e) => onChangeField("birthPlace", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Tanggal Lahir"
              type="date"
              value={values.birthDate}
              onChange={(e) => onChangeField("birthDate", e.target.value)}
            />
            <SelectField
              label="Pendidikan Terakhir"
              placeholder="Pilih pendidikan terakhir"
              value={values.lastEducation}
              onChange={(e) => onChangeField("lastEducation", e.target.value)}
              options={educationOptions.map((v) => ({ value: v, label: v }))}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-sm font-semibold text-[#334155]">
              Pendidikan Pesantren
            </span>
            <div className="flex flex-wrap gap-5 py-1">
              <Radio
                label="Pernah"
                name="pesantrenEducation"
                checked={values.pesantrenEducation}
                onChange={() => onChangeField("pesantrenEducation", true)}
              />
              <Radio
                label="Tidak pernah"
                name="pesantrenEducation"
                checked={!values.pesantrenEducation}
                onChange={() => onChangeField("pesantrenEducation", false)}
              />
            </div>
          </div>

          {values.pesantrenEducation ? (
            <TextField
              label="Nama Pesantren"
              placeholder="Masukkan nama pesantren"
              value={values.pesantrenName}
              onChange={(e) => onChangeField("pesantrenName", e.target.value)}
            />
          ) : null}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Nomor Kontak / WhatsApp"
              required
              placeholder="08xxxxxxxxxx"
              value={values.phone}
              onChange={(e) => onChangeField("phone", e.target.value)}
            />
            <TextField
              label="Alamat"
              placeholder="Alamat domisili"
              value={values.address}
              onChange={(e) => onChangeField("address", e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Block B: Jabatan dan Organisasi di Masjid */}
      <div className="rounded-xl border border-[#e2e8f0] p-4 sm:p-5">
        <h3 className="mb-4 text-[15px] font-bold text-[#244c39]">
          B. Jabatan dan Organisasi di Masjid
        </h3>
        <div className="space-y-4">
          <SelectField
            label="Jabatan Utama"
            required
            placeholder="Pilih jabatan utama"
            value={values.primaryRole}
            onChange={(e) => onChangeField("primaryRole", e.target.value)}
            options={roleOptions.map((v) => ({ value: v, label: v }))}
          />

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#334155]">Bidang / Seksi</span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {bidangOptions.map((b) => (
                <div
                  key={b}
                  className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-xs text-[#334155] transition-colors hover:bg-slate-50"
                >
                  <Checkbox
                    label={b}
                    checked={values.bidang.includes(b)}
                    onChange={() => onToggleBidang(b)}
                  />
                </div>
              ))}
            </div>
          </div>

          <TextAreaField
            label="Tugas Tambahan"
            rows={3}
            placeholder="Tuliskan amanah atau tugas tambahan (jika ada)"
            value={values.additionalTasks}
            onChange={(e) => onChangeField("additionalTasks", e.target.value)}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <TextField
              label="Masa Khidmat"
              placeholder="Contoh: 2026-2031"
              value={values.servicePeriod}
              onChange={(e) => onChangeField("servicePeriod", e.target.value)}
            />
            <SelectField
              label="Status"
              value={values.isActive ? "Aktif" : "Nonaktif"}
              onChange={(e) => onChangeField("isActive", e.target.value === "Aktif")}
              options={[
                { value: "Aktif", label: "Aktif" },
                { value: "Nonaktif", label: "Nonaktif" },
              ]}
            />
          </div>

          <div>
            <span className="mb-2 block text-sm font-semibold text-[#334155]">
              Kompetensi / Keahlian
            </span>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {competencyOptions.map((c) => (
                <div
                  key={c}
                  className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-xs text-[#334155] transition-colors hover:bg-slate-50"
                >
                  <Checkbox
                    label={c}
                    checked={values.competencies.includes(c)}
                    onChange={() => onToggleCompetency(c)}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#e2e8f0] pt-4">
        <span className="text-xs text-[#64748b]">
          Pastikan data pribadi dan jabatan sudah diisi dengan benar.
        </span>
        <div className="flex flex-wrap gap-2">
          {isEditing ? (
            <Button type="button" variant="secondary" onClick={onCancelEdit}>
              Batal
            </Button>
          ) : null}
          <Button type="submit" loading={isSaving}>
            {isEditing ? "Simpan Perubahan" : "Simpan Data Takmir"}
          </Button>
        </div>
      </div>
    </form>
  );
}
