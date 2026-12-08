"use client";

import { ArrowRight, Save } from "lucide-react";
import { type FormEvent, useMemo, useState } from "react";
import type {
    DomainWorshipPlaceType,
    MosqueProfileDTO,
} from "@/modules/mosques/domain/types/MosqueTypes";
import type { DistrictOption, ReferenceGroups } from "@/sections/mosque-profile/types";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextAreaField from "@/shared-ui/components/TextAreaField";
import TextField from "@/shared-ui/components/TextField";

interface MosqueProfileStep1IdentityProps {
    readonly profile: MosqueProfileDTO;
    readonly districts: readonly DistrictOption[];
    readonly references: ReferenceGroups;
    readonly isSaving: boolean;
    readonly onSave: (payload: unknown) => Promise<boolean>;
    readonly onNext: () => void;
}

export function MosqueProfileStep1Identity({
    profile,
    districts,
    references,
    isSaving,
    onSave,
    onNext,
}: MosqueProfileStep1IdentityProps) {
    const [name, setName] = useState(profile.name);
    const [popularName, setPopularName] = useState(profile.popularName ?? "");
    const [type, setType] = useState<DomainWorshipPlaceType>(profile.type);
    const [foundedYear, setFoundedYear] = useState(
        profile.foundedYear ? String(profile.foundedYear) : "",
    );
    const [simasRegistered, setSimasRegistered] = useState(profile.simasRegistered);
    const [simasNumber, setSimasNumber] = useState(profile.simasNumber ?? "");
    const [shortDescription, setShortDescription] = useState(profile.shortDescription ?? "");
    const [districtCode, setDistrictCode] = useState(profile.districtCode);
    const [subDistrictCode, setSubDistrictCode] = useState(profile.subDistrictCode);
    const [fullAddress, setFullAddress] = useState(profile.fullAddress);
    const [postalCode, setPostalCode] = useState(profile.postalCode ?? "");
    const [googleMapsUrl, setGoogleMapsUrl] = useState(profile.googleMapsUrl ?? "");
    const [latitude, setLatitude] = useState(
        profile.latitude !== null ? String(profile.latitude) : "",
    );
    const [longitude, setLongitude] = useState(
        profile.longitude !== null ? String(profile.longitude) : "",
    );
    const [phone, setPhone] = useState(profile.phone ?? "");
    const [email, setEmail] = useState(profile.email ?? "");
    const [founders, setFounders] = useState(profile.founders ?? "");
    const [history, setHistory] = useState(profile.history ?? "");
    const [landStatus, setLandStatus] = useState(profile.landStatus ?? "");
    const [landAreaSqm, setLandAreaSqm] = useState(
        profile.landAreaSqm !== null ? String(profile.landAreaSqm) : "",
    );
    const [buildingStatus, setBuildingStatus] = useState(profile.buildingStatus ?? "");
    const [aiwCertificateNumber, setAiwCertificateNumber] = useState(
        profile.aiwCertificateNumber ?? "",
    );

    const subDistrictOptions = useMemo(() => {
        const found = districts.find((d) => d.code === districtCode);
        return (found?.subDistricts ?? []).map((sd) => ({
            value: sd.code,
            label: sd.name,
        }));
    }, [districts, districtCode]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await onSave({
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

    return (
        <Card title="Bagian 1: Identitas, Lokasi, Kontak & Tanah">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
                        options={references.landStatus.map((v) => ({ value: v, label: v }))}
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
                        options={references.buildingStatus.map((v) => ({ value: v, label: v }))}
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
                        onClick={onNext}
                        leftIcon={<ArrowRight className="h-4 w-4" strokeWidth={1.75} />}
                    >
                        Selanjutnya
                    </Button>
                </div>
            </form>
        </Card>
    );
}