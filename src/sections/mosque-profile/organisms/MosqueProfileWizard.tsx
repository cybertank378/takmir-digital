"use client";

import { ArrowLeft, ArrowRight, Save, Upload } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import type {
  DomainDocumentCategory,
  DomainWorshipPlaceType,
  MosqueDocumentDTO,
  MosqueProfileDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import { useMosquesApi } from "@/modules/mosques/presentation/hooks/useMosquesApi";
import { MosqueProfileHeroView } from "@/sections/mosque-profile/molecules/MosqueProfileHeroView";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import Checkbox from "@/shared-ui/components/Checkbox";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface DistrictOption {
  readonly code: string;
  readonly name: string;
  readonly subDistricts: readonly {
    readonly code: string;
    readonly name: string;
  }[];
}

export interface ReferenceGroups {
  readonly keNuanIdentity: readonly string[];
  readonly strukturNu: readonly string[];
  readonly amaliahAswaja: readonly string[];
  readonly tradisiKegiatan: readonly string[];
  readonly fiqhMadzhab: readonly string[];
  readonly aqidahGuideline: readonly string[];
  readonly tasawufReference: readonly string[];
  readonly typology: readonly string[];
  readonly karakteristikLingkungan: readonly string[];
  readonly fungsiUtama: readonly string[];
  readonly landStatus: readonly string[];
  readonly buildingStatus: readonly string[];
}

interface MosqueProfileWizardProps {
  readonly initialProfile: MosqueProfileDTO;
  readonly districts: readonly DistrictOption[];
  readonly references: ReferenceGroups;
}

const WIZARD_TABS = [
  { step: 1, label: "1. Identitas & Registrasi" },
  { step: 2, label: "2. Afiliasi & Ke-NU-an" },
  { step: 3, label: "3. Tipologi & Karakteristik" },
  { step: 4, label: "4. Dokumentasi" },
  { step: 5, label: "5. Media Sosial" },
] as const;

const DOCUMENT_SLOTS: readonly {
  readonly category: DomainDocumentCategory;
  readonly label: string;
  readonly required?: boolean;
  readonly allowPdf?: boolean;
}[] = [
  { category: "FOTO_UTAMA", label: "Foto Utama Masjid / Musholla", required: true },
  { category: "LOGO_MASJID", label: "Logo Masjid", required: true },
  { category: "FOTO_RUANG_UTAMA", label: "Foto Ruang Shalat Utama" },
  { category: "FOTO_WUDU", label: "Foto Tempat Wudhu" },
  { category: "FOTO_RUANG_PEREMPUAN", label: "Foto Ruang Shalat Perempuan" },
  { category: "FOTO_FASILITAS_LAIN", label: "Foto Fasilitas Lainnya" },
  { category: "SK_PENGURUS", label: "SK Pengurus Takmir (PDF / Foto)", allowPdf: true },
  { category: "LEGALITAS", label: "Dokumen Legalitas / AIW / Wakaf (PDF / Foto)", allowPdf: true },
  { category: "LAINNYA", label: "Dokumen Pendukung Lainnya (PDF / Foto)", allowPdf: true },
];

function toggleArrayItem(list: readonly string[], item: string): string[] {
  return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}

export function MosqueProfileWizard({
  initialProfile,
  districts,
  references,
}: MosqueProfileWizardProps) {
  const mosquesApi = useMosquesApi();
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [profile, setProfile] = useState<MosqueProfileDTO>(initialProfile);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingCat, setUploadingCat] = useState<DomainDocumentCategory | null>(null);
  const [feedback, setFeedback] = useState<{
    readonly ok: boolean;
    readonly text: string;
  } | null>(null);

  // Step 1 state
  const [name, setName] = useState(initialProfile.name);
  const [popularName, setPopularName] = useState(initialProfile.popularName ?? "");
  const [type, setType] = useState<DomainWorshipPlaceType>(initialProfile.type);
  const [foundedYear, setFoundedYear] = useState(
    initialProfile.foundedYear ? String(initialProfile.foundedYear) : "",
  );
  const [simasRegistered, setSimasRegistered] = useState(initialProfile.simasRegistered);
  const [simasNumber, setSimasNumber] = useState(initialProfile.simasNumber ?? "");
  const [shortDescription, setShortDescription] = useState(initialProfile.shortDescription ?? "");
  const [districtCode, setDistrictCode] = useState(initialProfile.districtCode);
  const [subDistrictCode, setSubDistrictCode] = useState(initialProfile.subDistrictCode);
  const [fullAddress, setFullAddress] = useState(initialProfile.fullAddress);
  const [postalCode, setPostalCode] = useState(initialProfile.postalCode ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(initialProfile.googleMapsUrl ?? "");
  const [latitude, setLatitude] = useState(
    initialProfile.latitude !== null ? String(initialProfile.latitude) : "",
  );
  const [longitude, setLongitude] = useState(
    initialProfile.longitude !== null ? String(initialProfile.longitude) : "",
  );
  const [phone, setPhone] = useState(initialProfile.phone ?? "");
  const [email, setEmail] = useState(initialProfile.email ?? "");
  const [founders, setFounders] = useState(initialProfile.founders ?? "");
  const [history, setHistory] = useState(initialProfile.history ?? "");
  const [landStatus, setLandStatus] = useState(initialProfile.landStatus ?? "");
  const [landAreaSqm, setLandAreaSqm] = useState(
    initialProfile.landAreaSqm !== null ? String(initialProfile.landAreaSqm) : "",
  );
  const [buildingStatus, setBuildingStatus] = useState(initialProfile.buildingStatus ?? "");
  const [aiwCertificateNumber, setAiwCertificateNumber] = useState(
    initialProfile.aiwCertificateNumber ?? "",
  );

  // Step 2 state
  const [keNuanIdentity, setKeNuanIdentity] = useState(initialProfile.keNuanIdentity ?? "");
  const [strukturNu, setStrukturNu] = useState<string[]>([...initialProfile.strukturNu]);
  const [amaliahAswaja, setAmaliahAswaja] = useState<string[]>([...initialProfile.amaliahAswaja]);
  const [tradisiKegiatan, setTradisiKegiatan] = useState<string[]>([
    ...initialProfile.tradisiKegiatan,
  ]);
  const [fiqhMadzhab, setFiqhMadzhab] = useState(initialProfile.fiqhMadzhab ?? "");
  const [aqidahGuideline, setAqidahGuideline] = useState(initialProfile.aqidahGuideline ?? "");
  const [tasawufReference, setTasawufReference] = useState(initialProfile.tasawufReference ?? "");

  // Step 3 state
  const [typology, setTypology] = useState(initialProfile.typology ?? "");
  const [capacity, setCapacity] = useState(
    initialProfile.capacity ? String(initialProfile.capacity) : "",
  );
  const [karakteristikLingkungan, setKarakteristikLingkungan] = useState<string[]>([
    ...initialProfile.karakteristikLingkungan,
  ]);
  const [fungsiUtama, setFungsiUtama] = useState<string[]>([...initialProfile.fungsiUtama]);

  // Step 4 state
  const [documents, setDocuments] = useState<readonly MosqueDocumentDTO[]>(
    initialProfile.documents,
  );

  // Step 5 state
  const getSocial = (platform: string) =>
    initialProfile.socialMedia.find((s) => s.platform === platform)?.handleOrUrl ?? "";
  const [website, setWebsite] = useState(getSocial("WEBSITE"));
  const [youtube, setYoutube] = useState(getSocial("YOUTUBE"));
  const [facebook, setFacebook] = useState(getSocial("FACEBOOK"));
  const [instagram, setInstagram] = useState(getSocial("INSTAGRAM"));
  const [xHandle, setXHandle] = useState(getSocial("X"));
  const [threads, setThreads] = useState(getSocial("THREADS"));
  const [tiktok, setTiktok] = useState(getSocial("TIKTOK"));

  const subDistrictOptions = useMemo(() => {
    const found = districts.find((d) => d.code === districtCode);
    return (found?.subDistricts ?? []).map((sd) => ({
      value: sd.code,
      label: sd.name,
    }));
  }, [districts, districtCode]);

  const saveStep = async (stepNumber: 1 | 2 | 3 | 5, payloadBody: unknown) => {
    setIsSaving(true);
    setFeedback(null);

    try {
      const result = await mosquesApi.saveProfileStep(profile.id, payloadBody);

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? `Gagal menyimpan Tahap ${stepNumber}.`,
        });
        return false;
      }

      setProfile(result.data);
      setFeedback({
        ok: true,
        text: `Draf Tahap ${stepNumber} berhasil disimpan (Versi ${result.data.version}).`,
      });
      return true;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStep1 = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep(1, {
      step: 1,
      name,
      popularName: popularName || null,
      type,
      foundedYear: foundedYear ? Number(foundedYear) : null,
      simasRegistered,
      simasNumber: simasRegistered ? simasNumber || null : null,
      shortDescription: shortDescription || null,
      districtCode,
      subDistrictCode,
      fullAddress,
      postalCode: postalCode || null,
      googleMapsUrl: googleMapsUrl || null,
      latitude: latitude ? Number(latitude) : null,
      longitude: longitude ? Number(longitude) : null,
      phone: phone || null,
      email: email || null,
      founders: founders || null,
      history: history || null,
      landStatus: landStatus || null,
      landAreaSqm: landAreaSqm ? Number(landAreaSqm) : null,
      buildingStatus: buildingStatus || null,
      aiwCertificateNumber: aiwCertificateNumber || null,
    });
  };

  const handleSaveStep2 = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep(2, {
      step: 2,
      keNuanIdentity,
      strukturNu,
      amaliahAswaja,
      tradisiKegiatan,
      fiqhMadzhab: fiqhMadzhab || null,
      aqidahGuideline: aqidahGuideline || null,
      tasawufReference: tasawufReference || null,
    });
  };

  const handleSaveStep3 = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep(3, {
      step: 3,
      typology,
      capacity: Number(capacity || "0"),
      karakteristikLingkungan,
      fungsiUtama,
    });
  };

  const handleSaveStep5 = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await saveStep(5, {
      step: 5,
      socialMedia: [
        { platform: "WEBSITE", handleOrUrl: website },
        { platform: "YOUTUBE", handleOrUrl: youtube },
        { platform: "FACEBOOK", handleOrUrl: facebook },
        { platform: "INSTAGRAM", handleOrUrl: instagram },
        { platform: "X", handleOrUrl: xHandle },
        { platform: "THREADS", handleOrUrl: threads },
        { platform: "TIKTOK", handleOrUrl: tiktok },
      ],
    });
  };

  const handleFileUpload = async (category: DomainDocumentCategory, file: File | null) => {
    if (!file) return;
    setUploadingCat(category);
    setFeedback(null);

    try {
      const result = await mosquesApi.uploadDocument(profile.id, category, file);

      if (!result.ok) {
        setFeedback({
          ok: false,
          text: result.message ?? "Gagal mengunggah dokumen.",
        });
        return;
      }

      const uploaded = result.data;
      setDocuments((prev) => [uploaded, ...prev]);
      setFeedback({
        ok: true,
        text: `File "${uploaded.fileName}" berhasil diunggah ke penyimpanan privat.`,
      });
    } finally {
      setUploadingCat(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <Card
        title={`Profil Masjid: ${profile.name}`}
        subtitle={`Kode LTMNU: ${profile.ltmnuCode} • Versi ${profile.version}`}
        headerAction={<Badge variant="info">{profile.verificationStatus}</Badge>}
      >
        <MosqueProfileHeroView
          completionPercentage={profile.completionPercentage}
          version={profile.version}
        />
      </Card>

      {/* Tab Navigasi 5 Tahap */}
      <nav
        aria-label="Tahapan Profil Masjid"
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5"
      >
        {WIZARD_TABS.map((tab) => {
          const isActive = tab.step === activeStep;
          return (
            <Button
              key={tab.step}
              type="button"
              size="sm"
              variant={isActive ? "filled" : "outline"}
              color={isActive ? "primary" : "secondary"}
              onClick={() => setActiveStep(tab.step)}
              className="justify-start"
            >
              {tab.label}
            </Button>
          );
        })}
      </nav>

      {feedback ? (
        <div
          role="alert"
          className={`rounded-lg border px-4 py-3 text-sm ${
            feedback.ok
              ? "border-[#16734f]/30 bg-[#eaf5ef] text-[#16734f]"
              : "border-[#fecaca] bg-[#fef2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </div>
      ) : null}

      {/* TAHAP 1 */}
      {activeStep === 1 ? (
        <Card title="Bagian 1: Identitas, Lokasi, Kontak & Tanah">
          <form onSubmit={handleSaveStep1} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField label="ID Masjid LTMNU" value={profile.ltmnuCode} disabled />
              <TextField
                label="Nama Masjid / Musholla"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <TextField
                label="Nama Populer"
                value={popularName}
                onChange={(e) => setPopularName(e.target.value)}
              />
              <SelectField
                label="Jenis Tempat Ibadah"
                required
                value={type}
                onChange={(e) => setType(e.target.value as DomainWorshipPlaceType)}
                options={[
                  { value: "MASJID", label: "Masjid" },
                  { value: "MUSHOLLA", label: "Musholla" },
                ]}
              />
              <TextField
                label="Tahun Berdiri"
                type="number"
                value={foundedYear}
                onChange={(e) => setFoundedYear(e.target.value)}
              />
              <SelectField
                label="Status Registrasi SIMAS"
                required
                value={simasRegistered ? "YES" : "NO"}
                onChange={(e) => setSimasRegistered(e.target.value === "YES")}
                options={[
                  { value: "NO", label: "Belum Terdaftar" },
                  { value: "YES", label: "Sudah Terdaftar" },
                ]}
              />
            </div>

            {simasRegistered ? (
              <TextField
                label="Nomor SIMAS Kemenag"
                required
                placeholder="Contoh: 01.4.13.71.01.000001"
                value={simasNumber}
                onChange={(e) => setSimasNumber(e.target.value)}
              />
            ) : null}

            <TextAreaField
              label="Deskripsi Singkat"
              rows={3}
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SelectField
                label="Kecamatan"
                required
                value={districtCode}
                onChange={(e) => {
                  setDistrictCode(e.target.value);
                  setSubDistrictCode("");
                }}
                options={districts.map((d) => ({ value: d.code, label: d.name }))}
              />
              <SelectField
                label="Kelurahan"
                required
                value={subDistrictCode}
                onChange={(e) => setSubDistrictCode(e.target.value)}
                options={subDistrictOptions}
              />
            </div>

            <TextAreaField
              label="Alamat Lengkap"
              required
              rows={2}
              value={fullAddress}
              onChange={(e) => setFullAddress(e.target.value)}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <TextField
                label="Kode Pos (5 Digit)"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
              />
              <TextField
                label="Latitude"
                type="number"
                step="any"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
              />
              <TextField
                label="Longitude"
                type="number"
                step="any"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <TextField
                label="Tautan Google Maps"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
              />
              <TextField
                label="No. Telepon / WA Masjid"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <TextField
                label="Email Masjid"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SelectField
                label="Status Tanah"
                placeholder="Pilih status tanah"
                value={landStatus}
                onChange={(e) => setLandStatus(e.target.value)}
                options={references.landStatus.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
              <TextField
                label="Luas Tanah (m²)"
                type="number"
                value={landAreaSqm}
                onChange={(e) => setLandAreaSqm(e.target.value)}
              />
              <SelectField
                label="Status Bangunan"
                placeholder="Pilih status bangunan"
                value={buildingStatus}
                onChange={(e) => setBuildingStatus(e.target.value)}
                options={references.buildingStatus.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
              <TextField
                label="Nomor Sertifikat AIW / Wakaf"
                value={aiwCertificateNumber}
                onChange={(e) => setAiwCertificateNumber(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Pendiri / Tokoh Perintis"
                value={founders}
                onChange={(e) => setFounders(e.target.value)}
              />
              <TextAreaField
                label="Sejarah Singkat"
                rows={2}
                value={history}
                onChange={(e) => setHistory(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button
                type="submit"
                loading={isSaving}
                leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
              >
                Simpan Draf Tahap 1
              </Button>
              <Button
                variant="outline"
                onClick={() => setActiveStep(2)}
                leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
              >
                Selanjutnya
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {/* TAHAP 2 */}
      {activeStep === 2 ? (
        <Card title="Bagian 2: Afiliasi & Ke-NU-an">
          <form onSubmit={handleSaveStep2} className="flex flex-col gap-5">
            <SelectField
              label="1. Identitas dan Karakteristik Ke-NU-an"
              required
              placeholder="Pilih identitas dan karakteristik Ke-NU-an"
              value={keNuanIdentity}
              onChange={(e) => setKeNuanIdentity(e.target.value)}
              options={references.keNuanIdentity.map((v) => ({
                value: v,
                label: v,
              }))}
            />

            <div>
              <p className="mb-2 text-sm font-medium text-[#172b24]">Keterlibatan Struktur NU</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
                {references.strukturNu.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
                  >
                    <Checkbox
                      label={item}
                      checked={strukturNu.includes(item)}
                      onChange={() => setStrukturNu((prev) => toggleArrayItem(prev, item))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-0.5 text-sm font-medium text-[#172b24]">
                3. Amaliah ibadah Ahlussunnah wal Jamaah <span className="text-[#b91c1c]">*</span>
              </p>
              <p className="mb-2 text-xs text-[#64748b]">
                Pilih semua yang sesuai. Tidak menanyakan frekuensi pelaksanaan.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
                {references.amaliahAswaja.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
                  >
                    <Checkbox
                      label={item}
                      checked={amaliahAswaja.includes(item)}
                      onChange={() => setAmaliahAswaja((prev) => toggleArrayItem(prev, item))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-0.5 text-sm font-medium text-[#172b24]">4. Tradisi dan Kegiatan</p>
              <p className="mb-2 text-xs text-[#64748b]">
                Pilih semua tradisi atau kegiatan yang ada di masjid.
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {references.tradisiKegiatan.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
                  >
                    <Checkbox
                      label={item}
                      checked={tradisiKegiatan.includes(item)}
                      onChange={() => setTradisiKegiatan((prev) => toggleArrayItem(prev, item))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <SelectField
                label="Mazhab Fikih"
                placeholder="Pilih mazhab"
                value={fiqhMadzhab}
                onChange={(e) => setFiqhMadzhab(e.target.value)}
                options={references.fiqhMadzhab.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
              <SelectField
                label="Pedoman Aqodah"
                placeholder="Pilih pedoman aqodah"
                value={aqidahGuideline}
                onChange={(e) => setAqidahGuideline(e.target.value)}
                options={references.aqidahGuideline.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
              <SelectField
                label="Rujukan Tasawuf"
                placeholder="Pilih rujukan tasawuf"
                value={tasawufReference}
                onChange={(e) => setTasawufReference(e.target.value)}
                options={references.tasawufReference.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setActiveStep(1)}
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              >
                Sebelumnya
              </Button>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  loading={isSaving}
                  leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
                >
                  Simpan Draf Tahap 2
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActiveStep(3)}
                  leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                >
                  Selanjutnya
                </Button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {/* TAHAP 3 */}
      {activeStep === 3 ? (
        <Card title="Bagian 3: Tipologi & Karakteristik">
          <form onSubmit={handleSaveStep3} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <SelectField
                label="Tipologi Masjid"
                required
                placeholder="Pilih tipologi masjid"
                value={typology}
                onChange={(e) => setTypology(e.target.value)}
                options={references.typology.map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
              <TextField
                label="Kapasitas Jamaah (Orang)"
                type="number"
                required
                min={1}
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
              />
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-[#172b24]">
                Karakteristik Lingkungan <span className="text-[#b91c1c]">*</span>
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {references.karakteristikLingkungan.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
                  >
                    <Checkbox
                      label={item}
                      checked={karakteristikLingkungan.includes(item)}
                      onChange={() =>
                        setKarakteristikLingkungan((prev) => toggleArrayItem(prev, item))
                      }
                    />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-sm font-medium text-[#172b24]">Fungsi Utama Masjid</p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {references.fungsiUtama.map((item) => (
                  <div
                    key={item}
                    className="flex min-h-11 items-center rounded-lg border border-[#e2e8f0] px-3 text-sm"
                  >
                    <Checkbox
                      label={item}
                      checked={fungsiUtama.includes(item)}
                      onChange={() => setFungsiUtama((prev) => toggleArrayItem(prev, item))}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setActiveStep(2)}
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              >
                Sebelumnya
              </Button>
              <div className="flex gap-2">
                <Button
                  type="submit"
                  loading={isSaving}
                  leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
                >
                  Simpan Draf Tahap 3
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setActiveStep(4)}
                  leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                >
                  Selanjutnya
                </Button>
              </div>
            </div>
          </form>
        </Card>
      ) : null}

      {/* TAHAP 4 */}
      {activeStep === 4 ? (
        <Card
          title="Bagian 4: Dokumentasi Masjid"
          subtitle="Unggah foto JPG, PNG, atau WebP (maks. 5 MB) serta dokumen PDF (maks. 10 MB untuk SK, Legalitas, & Lainnya). File disimpan secara privat."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {DOCUMENT_SLOTS.map((slot) => {
              const latestDoc = documents.find((d) => d.category === slot.category);
              return (
                <div
                  key={slot.category}
                  className="flex flex-col justify-between gap-3 rounded-lg border border-[#e2e8f0] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#172b24]">
                      {slot.label}
                      {slot.required ? <span className="ml-1 text-[#b91c1c]">*</span> : null}
                    </p>
                    {latestDoc ? (
                      <div className="mt-2 text-xs text-[#16734f]">
                        <p>Terunggah: {latestDoc.fileName}</p>
                        <a
                          href={`/api/files/${latestDoc.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-block font-semibold underline"
                        >
                          Lihat Berkas
                        </a>
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-[#64748b]">Belum ada file diunggah.</p>
                    )}
                  </div>

                  <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#e2e8f0] bg-[#f4f7f5] px-3 py-2 text-sm font-medium text-[#172b24] hover:bg-[#eaf5ef]">
                    <Upload className="h-4 w-4" strokeWidth={1.75} />
                    <span>{uploadingCat === slot.category ? "Mengunggah..." : "Pilih File"}</span>
                    <input
                      type="file"
                      accept={
                        slot.allowPdf
                          ? "image/jpeg,image/png,image/webp,application/pdf"
                          : "image/jpeg,image/png,image/webp"
                      }
                      className="sr-only"
                      disabled={uploadingCat === slot.category}
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        void handleFileUpload(slot.category, file);
                      }}
                    />
                  </label>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-2">
            <Button
              variant="outline"
              onClick={() => setActiveStep(3)}
              leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
            >
              Sebelumnya
            </Button>
            <Button
              variant="outline"
              onClick={() => setActiveStep(5)}
              leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
            >
              Selanjutnya
            </Button>
          </div>
        </Card>
      ) : null}

      {/* TAHAP 5 */}
      {activeStep === 5 ? (
        <Card title="Bagian 5: Media Sosial Resmi Masjid">
          <form onSubmit={handleSaveStep5} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextField
                label="Website Resmi"
                placeholder="https://masjid.or.id"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
              <TextField
                label="YouTube"
                placeholder="@namamasjid"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
              />
              <TextField
                label="Facebook"
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
              />
              <TextField
                label="Instagram"
                placeholder="@namamasjid"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
              />
              <TextField
                label="X (Twitter)"
                value={xHandle}
                onChange={(e) => setXHandle(e.target.value)}
              />
              <TextField
                label="Threads"
                value={threads}
                onChange={(e) => setThreads(e.target.value)}
              />
              <TextField
                label="TikTok"
                value={tiktok}
                onChange={(e) => setTiktok(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap justify-between gap-2 pt-2">
              <Button
                variant="outline"
                onClick={() => setActiveStep(4)}
                leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
              >
                Sebelumnya
              </Button>
              <Button
                type="submit"
                loading={isSaving}
                leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
              >
                Simpan Draf Tahap 5
              </Button>
            </div>
          </form>
        </Card>
      ) : null}
    </div>
  );
}
