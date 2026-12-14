"use client";

import Image from "next/image";
import { useState } from "react";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import { LtmnuTierBadge } from "@/sections/mosques/atoms/LtmnuTierBadge";
import { StatBox } from "@/sections/public-profile/atoms/StatBox";
import { Button } from "@/shared-ui/components/Button";

interface PublicProfileHeroProps {
    readonly profile: PublicMosqueProfileResponseDTO;
    readonly onOpenQr: () => void;
    readonly onShare: () => void;
}

function isSafeHttpUrl(url: string | null): url is string {
    if (!url) return false;
    return url.startsWith("https://") || url.startsWith("http://");
}

export function PublicProfileHero({
    profile,
    onOpenQr,
    onShare,
}: PublicProfileHeroProps) {
    const [photoFailed, setPhotoFailed] = useState(false);
    const [logoFailed, setLogoFailed] = useState(false);

    const showMainPhoto = Boolean(profile.identity.mainPhotoUrl) && !photoFailed;
    const fallbackLogoSrc =
        !logoFailed && profile.identity.logoUrl
            ? profile.identity.logoUrl
            : "/icon_nu.svg";

    return (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="relative min-h-56 bg-emerald-950 md:col-span-4 md:min-h-full">
                    {showMainPhoto && profile.identity.mainPhotoUrl ? (
                        <Image
                            src={profile.identity.mainPhotoUrl}
                            alt={profile.identity.name}
                            fill
                            unoptimized
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover"
                            onError={() => setPhotoFailed(true)}
                        />
                    ) : (
                        <div className="flex h-full min-h-56 flex-col items-center justify-center p-6 text-center text-emerald-100/80">
                            <Image
                                src={fallbackLogoSrc}
                                alt={`Logo ${profile.identity.name}`}
                                width={64}
                                height={64}
                                unoptimized
                                className="mb-3 h-16 w-16 rounded-full bg-white/95 object-contain p-2 shadow-sm"
                                onError={() => setLogoFailed(true)}
                            />
                            <span className="text-xs font-medium">
                                Foto utama belum tersedia
                            </span>
                        </div>
                    )}

                    <span className="absolute top-3 left-3 z-10 rounded-full bg-emerald-600/95 px-3 py-1 text-xs font-semibold text-white shadow-xs">
                        {profile.identity.typology}
                    </span>
                </div>

                <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-8">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                                ✓ Terverifikasi LTMNU
                            </span>
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700">
                                ID: {profile.identity.ltmnuCode}
                            </span>
                            <LtmnuTierBadge ltmnuCode={profile.identity.ltmnuCode} />
                            {profile.identity.simasRegistered &&
                                profile.identity.simasNumber && (
                                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-amber-200">
                                        SIMAS: {profile.identity.simasNumber}
                                    </span>
                                )}
                        </div>

                        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                            {profile.identity.name}
                        </h1>
                        {profile.identity.popularName && (
                            <p className="mt-0.5 text-sm text-slate-500">
                                Dikenal juga sebagai: {profile.identity.popularName}
                            </p>
                        )}

                        <p className="mt-3 text-sm leading-relaxed text-slate-600">
                            {profile.location.fullAddress}
                            {profile.location.subDistrictName
                                ? `, Kel. ${profile.location.subDistrictName}`
                                : ""}
                            {profile.location.districtName
                                ? `, Kec. ${profile.location.districtName}`
                                : ""}
                            {profile.location.postalCode
                                ? ` ${profile.location.postalCode}`
                                : ""}
                        </p>
                    </div>

                    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
                        {isSafeHttpUrl(profile.location.googleMapsUrl) && (
                            <a
                                href={profile.location.googleMapsUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center rounded-xl bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                            >
                                Petunjuk Arah (Maps)
                            </a>
                        )}
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={onOpenQr}
                        >
                            QR Code Profil
                        </Button>
                        <Button type="button" variant="outline" size="sm" onClick={onShare}>
                            Bagikan
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-t border-slate-100 bg-slate-50/70 sm:grid-cols-4 sm:divide-y-0">
                <StatBox
                    label="Tahun Berdiri"
                    value={
                        profile.identity.foundedYear
                            ? String(profile.identity.foundedYear)
                            : "-"
                    }
                />
                <StatBox
                    label="Daya Tampung"
                    value={
                        profile.specifications.capacity
                            ? `${profile.specifications.capacity.toLocaleString("id-ID")} Jamaah`
                            : "-"
                    }
                />
                <StatBox
                    label="Luas Tanah"
                    value={
                        profile.specifications.landAreaSqm
                            ? `${profile.specifications.landAreaSqm.toLocaleString("id-ID")} m²`
                            : "-"
                    }
                />
                <StatBox
                    label="Status Tanah"
                    value={profile.specifications.landStatus ?? "-"}
                />
            </div>
        </section>
    );
}