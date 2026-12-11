"use client";

import { KeyRound, ShieldCheck } from "lucide-react";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { ProfileDetailField } from "@/sections/profile/atoms/ProfileDetailField";
import { Button } from "@/shared-ui/components/Button";

export interface ProfileDetailCardProps {
    readonly profile: ProfileResponseDTO;
    readonly onChangePasswordClick?: () => void;
}

export function ProfileDetailCard({
    profile,
    onChangePasswordClick,
}: ProfileDetailCardProps) {
    const accountStatus = profile.status ?? "AKTIF";

    return (
        <div className="w-full min-w-0 max-w-full space-y-5">
            <section className="w-full min-w-0 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-6">
                <div className="mb-4 flex flex-col gap-2 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                        <h3 className="text-base font-semibold tracking-tight text-slate-900">
                            Informasi Akun & Profil
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Detail identitas pengguna yang terdaftar dalam sistem.
                        </p>
                    </div>
                    <span className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                        {accountStatus}
                    </span>
                </div>

                <dl className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-1 lg:grid-cols-2">
                    <ProfileDetailField label="Nama Lengkap" value={profile.name} />
                    <ProfileDetailField label="Alamat Email" value={profile.email} />
                    <ProfileDetailField
                        label="Username"
                        value={profile.username ? `@${profile.username}` : null}
                        readOnlyBadge
                    />
                    <ProfileDetailField label="Role Akun" value={profile.role} readOnlyBadge />
                    <div className="min-w-0 lg:col-span-2">
                        <ProfileDetailField
                            label="Nomor Telepon"
                            value={profile.phone}
                            isLast
                        />
                    </div>
                </dl>
            </section>

            <section className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-2">
                <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:p-5">
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                                <ShieldCheck className="h-4 w-4" />
                            </div>
                            <h4 className="text-sm font-semibold text-slate-900">
                                Keamanan & Akses
                            </h4>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-500">
                            Sesi autentikasi dilindungi dengan cookie terenkripsi HttpOnly.
                        </p>
                    </div>

                    {onChangePasswordClick && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onChangePasswordClick}
                            leftIcon={<KeyRound className="h-3.5 w-3.5 shrink-0" />}
                            className="w-full shrink-0 sm:w-auto"
                        >
                            Ubah Kata Sandi
                        </Button>
                    )}
                </div>

                <div className="flex min-w-0 flex-col justify-center gap-1.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                        <h4 className="text-sm font-semibold text-slate-900">
                            Referensi Akun
                        </h4>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-medium text-slate-700">
                            {profile.code}
                        </span>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500">
                        Perubahan pada nama, alamat email, nomor telepon, dan avatar otomatis tersinkronisasi ke seluruh layanan.
                    </p>
                </div>
            </section>
        </div>
    );
}