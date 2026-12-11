"use client";

import { AtSign, Mail, Phone, Shield, User } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { Button } from "@/shared-ui/components/Button";
import TextField from "@/shared-ui/components/TextField";

export interface ProfileFormViewProps {
    readonly profile: ProfileResponseDTO;
    readonly saving: boolean;
    readonly onSubmit: (payload: UpdateProfileRequestDTO) => Promise<void>;
    readonly onCancel?: () => void;
}

export function ProfileFormView({
    profile,
    saving,
    onSubmit,
    onCancel,
}: ProfileFormViewProps) {
    const [name, setName] = useState(profile.name);
    const [email, setEmail] = useState(profile.email);
    const [phone, setPhone] = useState(profile.phone ?? "");

    useEffect(() => {
        setName(profile.name);
        setEmail(profile.email);
        setPhone(profile.phone ?? "");
    }, [profile]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await onSubmit({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone: phone.trim() ? phone.trim() : null,
        });
    };

    return (
        <form
            onSubmit={(e) => void handleSubmit(e)}
            className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs"
        >
            <div className="border-b border-slate-100 pb-3.5">
                <h3 className="text-base font-semibold text-slate-900">Perbarui Profil</h3>
                <p className="mt-0.5 text-xs text-slate-500">
                    Nama, email, dan nomor telepon dapat diperbarui; username dan role bersifat read-only.
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
                <TextField
                    id="edit-profile-name"
                    label="Nama Lengkap"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    leftIcon={User}
                    minLengthValue={2}
                    maxLengthValue={150}
                    showCounter
                    placeholder="Masukkan nama lengkap"
                />

                <TextField
                    id="edit-profile-email"
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    leftIcon={Mail}
                    maxLengthValue={255}
                    placeholder="nama@domain.com"
                />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <TextField
                    id="edit-profile-phone"
                    label="Nomor Telepon"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    leftIcon={Phone}
                    maxLengthValue={32}
                    placeholder="08xxxxxxxxxx"
                    helperText="Opsional"
                />

                <TextField
                    label="Username"
                    type="text"
                    value={profile.username ?? "-"}
                    readOnly
                    disabled
                    aria-readonly="true"
                    leftIcon={AtSign}
                    helperText="Username bersifat read-only."
                />

                <TextField
                    label="Role Akun"
                    type="text"
                    value={profile.role}
                    readOnly
                    disabled
                    aria-readonly="true"
                    leftIcon={Shield}
                    helperText="Role akun bersifat read-only."
                />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
                {onCancel && (
                    <Button type="button" variant="outline" disabled={saving} onClick={onCancel}>
                        Batal
                    </Button>
                )}
                <Button type="submit" disabled={saving}>
                    {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
            </div>
        </form>
    );
}