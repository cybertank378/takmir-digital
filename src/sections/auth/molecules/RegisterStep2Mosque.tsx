"use client";

import { ArrowLeft, MapPin, Send } from "lucide-react";
import type { DistrictOption } from "@/modules/auth/presentation/hooks/useAuthApi";
import { Button } from "@/shared-ui/components/Button";
import { MasjidIcon } from "@/shared-ui/components/Icons";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface RegisterStep2MosqueProps {
  readonly worshipPlaceType: "MASJID" | "MUSHOLLA";
  readonly mosqueName: string;
  readonly districtCode: string;
  readonly subDistrictCode: string;
  readonly fullAddress: string;
  readonly districts: readonly DistrictOption[];
  readonly subDistrictOptions: readonly { readonly value: string; readonly label: string }[];
  readonly isLoadingRegions: boolean;
  readonly isSubmitting: boolean;
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>;
  readonly onWorshipPlaceTypeChange: (value: "MASJID" | "MUSHOLLA") => void;
  readonly onMosqueNameChange: (value: string) => void;
  readonly onDistrictChange: (value: string) => void;
  readonly onSubDistrictChange: (value: string) => void;
  readonly onFullAddressChange: (value: string) => void;
  readonly onPrevStep: () => void;
}

export function RegisterStep2Mosque({
  worshipPlaceType,
  mosqueName,
  districtCode,
  subDistrictCode,
  fullAddress,
  districts,
  subDistrictOptions,
  isLoadingRegions,
  isSubmitting,
  fieldErrors,
  onWorshipPlaceTypeChange,
  onMosqueNameChange,
  onDistrictChange,
  onSubDistrictChange,
  onFullAddressChange,
  onPrevStep,
}: RegisterStep2MosqueProps) {
  return (
    <div className="animate-auth-in space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-emerald-800 uppercase">
        <MasjidIcon className="h-4 w-4" aria-hidden="true" />
        <span>Profil Masjid / Musholla &amp; Wilayah</span>
      </div>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-slate-700">
          Jenis Tempat Ibadah <span className="text-rose-600">*</span>
        </span>
        <div className="grid grid-cols-2 gap-2.5">
          {(["MASJID", "MUSHOLLA"] as const).map((typeOption) => {
            const active = worshipPlaceType === typeOption;
            return (
              <Button
                key={typeOption}
                type="button"
                variant={active ? "label" : "outline"}
                color={active ? "primary" : "secondary"}
                leftIcon={<MasjidIcon className="h-4 w-4" aria-hidden="true" />}
                onClick={() => onWorshipPlaceTypeChange(typeOption)}
                fullWidth
              >
                {typeOption === "MASJID" ? "Masjid" : "Musholla"}
              </Button>
            );
          })}
        </div>
        {fieldErrors.worshipPlaceType?.[0] ? (
          <p className="text-xs text-rose-600">{fieldErrors.worshipPlaceType[0]}</p>
        ) : null}
      </div>

      <TextField
        label="Nama Masjid / Musholla"
        required
        placeholder="Contoh: Masjid Agung Al-Ittihad"
        value={mosqueName}
        onChange={(e) => onMosqueNameChange(e.target.value)}
        error={fieldErrors.mosqueName?.[0]}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Kecamatan (Kota Tangerang)"
          required
          disabled={isLoadingRegions}
          placeholder={isLoadingRegions ? "Memuat daftar kecamatan..." : "Pilih Kecamatan"}
          value={districtCode}
          onChange={(e) => onDistrictChange(e.target.value)}
          options={districts.map((d) => ({
            value: d.code,
            label: d.name,
          }))}
          error={fieldErrors.districtCode?.[0]}
        />
        <SelectField
          label="Kelurahan"
          required
          disabled={!districtCode || isLoadingRegions}
          placeholder={districtCode ? "Pilih Kelurahan" : "Pilih Kecamatan terlebih dahulu"}
          value={subDistrictCode}
          onChange={(e) => onSubDistrictChange(e.target.value)}
          options={subDistrictOptions}
          error={fieldErrors.subDistrictCode?.[0]}
        />
      </div>

      <div className="space-y-1">
        <TextAreaField
          label="Alamat Lengkap"
          required
          rows={3}
          placeholder="Nama jalan, nomor, RT/RW, dan patokan lokasi masjid/musholla"
          value={fullAddress}
          onChange={(e) => onFullAddressChange(e.target.value)}
          error={fieldErrors.fullAddress?.[0]}
        />
        <p className="flex items-center gap-1.5 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Data wilayah digunakan untuk verifikasi oleh Admin LTMU Kota Tangerang.</span>
        </p>
      </div>

      <div className="grid gap-3 pt-2 sm:grid-cols-3">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={onPrevStep}
          disabled={isSubmitting}
          leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
          className="sm:col-span-1"
        >
          Kembali
        </Button>
        <Button
          type="submit"
          size="lg"
          loading={isSubmitting}
          leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
          className="active:scale-[0.99] sm:col-span-2"
        >
          Daftar &amp; Kirim Kode OTP
        </Button>
      </div>
    </div>
  );
}
