"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import { InfoRow } from "@/sections/public-profile/atomic/InfoRow";
import type { PublicProfileTab } from "@/sections/public-profile/molecules/ProfileTabNav";

interface PublicProfileTabsContentProps {
    readonly profile: PublicMosqueProfileResponseDTO;
    readonly activeTab: PublicProfileTab;
}

function isSafeHttpUrl(value: string): boolean {
    return value.startsWith("https://") || value.startsWith("http://");
}

export function PublicProfileTabsContent({
    profile,
    activeTab,
}: PublicProfileTabsContentProps) {
    const groupedFacilities = useMemo(() => {
        const map = new Map<string, (typeof profile.facilities)[number][]>();
        for (const item of profile.facilities) {
            const list = map.get(item.category) ?? [];
            list.push(item);
            map.set(item.category, list);
        }
        return Array.from(map.entries());
    }, [profile.facilities]);

    const groupedActivities = useMemo(() => {
        const map = new Map<string, (typeof profile.activities)[number][]>();
        for (const act of profile.activities) {
            const list = map.get(act.sectionLabel) ?? [];
            list.push(act);
            map.set(act.sectionLabel, list);
        }
        return Array.from(map.entries());
    }, [profile.activities]);

    const hasDescription = Boolean(profile.identity.shortDescription?.trim());
    const hasHistory = Boolean(profile.specifications.history?.trim());

    return (
        <section
            role="tabpanel"
            className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
        >
            {activeTab === "profil" && (
                <div className="space-y-6">
                    <div className="space-y-3">
                        <h2 className="text-base font-bold text-slate-900">
                            Deskripsi & Sejarah Singkat
                        </h2>

                        {!hasDescription && !hasHistory && (
                            <p className="text-sm text-slate-500">
                                Belum ada deskripsi atau catatan sejarah yang dipublikasikan.
                            </p>
                        )}

                        {hasDescription && (
                            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
                                {profile.identity.shortDescription}
                            </p>
                        )}

                        {hasHistory && (
                            <div>
                                {hasDescription && (
                                    <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                                        Sejarah Singkat
                                    </h3>
                                )}
                                <p className="mt-1 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                                    {profile.specifications.history}
                                </p>
                            </div>
                        )}

                        {profile.specifications.founders && (
                            <p className="pt-1 text-sm text-slate-700">
                                <span className="font-semibold">Pendiri:</span>{" "}
                                {profile.specifications.founders}
                            </p>
                        )}
                    </div>

                    <div className="border-t border-slate-100 pt-5">
                        <h3 className="text-base font-bold text-slate-900">
                            Identitas Ke-NU-an & Pedoman Keagamaan
                        </h3>
                        <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <InfoRow
                                label="Identitas Ke-NU-an"
                                value={profile.keNuan.identity}
                            />
                            <InfoRow
                                label="Madzhab Fiqh"
                                value={profile.keNuan.fiqhMadzhab}
                            />
                            <InfoRow
                                label="Pedoman Aqidah"
                                value={profile.keNuan.aqidahGuideline}
                            />
                            <InfoRow
                                label="Rujukan Tasawuf"
                                value={profile.keNuan.tasawufReference}
                            />
                            <InfoRow
                                label="Status Bangunan"
                                value={profile.specifications.buildingStatus}
                            />
                        </dl>
                    </div>
                </div>
            )}

            {activeTab === "fasilitas" && (
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Fasilitas & Sarana ({profile.facilities.length})
                    </h2>
                    {groupedFacilities.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">
                            Data fasilitas belum tersedia.
                        </p>
                    ) : (
                        <div className="mt-4 space-y-5">
                            {groupedFacilities.map(([category, items]) => (
                                <div key={category}>
                                    <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                                        {category}
                                    </h3>
                                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                                        {items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5"
                                            >
                                                <div>
                                                    <p className="text-sm font-medium text-slate-800">
                                                        {item.name}
                                                    </p>
                                                    {item.condition && (
                                                        <p className="text-xs text-slate-500">
                                                            Kondisi: {item.condition}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-slate-200">
                                                    {item.qty} {item.unit}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "takmir" && (
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Struktur Pengurus Takmir Aktif ({profile.takmirs.length})
                    </h2>
                    {profile.takmirs.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">
                            Data pengurus takmir aktif belum dipublikasikan.
                        </p>
                    ) : (
                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {profile.takmirs.map((takmir) => (
                                <div
                                    key={takmir.id}
                                    className="rounded-xl border border-slate-200 p-4"
                                >
                                    <p className="text-xs font-semibold text-emerald-700 uppercase">
                                        {takmir.primaryRole}
                                    </p>
                                    <p className="mt-1 text-sm font-bold text-slate-900">
                                        {takmir.fullName}
                                    </p>
                                    {takmir.servicePeriod && (
                                        <p className="mt-1 text-xs text-slate-500">
                                            Masa Khidmat: {takmir.servicePeriod}
                                        </p>
                                    )}
                                    {takmir.bidang.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {takmir.bidang.map((b) => (
                                                <span
                                                    key={b}
                                                    className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                                                >
                                                    {b}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "kegiatan" && (
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Program & Kegiatan Aktif ({profile.activities.length})
                    </h2>
                    {groupedActivities.length === 0 ? (
                        <p className="mt-3 text-sm text-slate-500">
                            Belum ada data kegiatan aktif yang tercatat.
                        </p>
                    ) : (
                        <div className="mt-4 space-y-5">
                            {groupedActivities.map(([sectionLabel, items]) => (
                                <div key={sectionLabel}>
                                    <h3 className="text-xs font-bold tracking-wider text-emerald-800 uppercase">
                                        {sectionLabel}
                                    </h3>
                                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                        {items.map((act) => (
                                            <div
                                                key={act.questionCode}
                                                className="flex items-start justify-between gap-3 rounded-xl border border-emerald-100 bg-emerald-50/40 p-3.5"
                                            >
                                                <div>
                                                    <p className="text-sm font-semibold text-slate-900">
                                                        {act.questionLabel}
                                                    </p>
                                                    {act.notes && (
                                                        <p className="mt-1 text-xs text-slate-600">
                                                            {act.notes}
                                                        </p>
                                                    )}
                                                </div>
                                                <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                                                    Aktif
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {activeTab === "kontak" && (
                <div className="space-y-5">
                    <h2 className="text-base font-bold text-slate-900">
                        Kontak, Media Sosial & Koordinat
                    </h2>
                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <InfoRow label="Telepon / WA" value={profile.contact.phone} />
                        <InfoRow label="Email Resmi" value={profile.contact.email} />
                        <InfoRow label="Kecamatan" value={profile.location.districtName} />
                        <InfoRow
                            label="Kelurahan / Desa"
                            value={profile.location.subDistrictName}
                        />
                        <InfoRow
                            label="Koordinat"
                            value={
                                profile.location.coordinates
                                    ? `${profile.location.coordinates.latitude}, ${profile.location.coordinates.longitude}`
                                    : null
                            }
                        />
                    </dl>

                    {profile.contact.socialMediaAccounts.length > 0 && (
                        <div className="border-t border-slate-100 pt-4">
                            <h3 className="text-sm font-bold text-slate-900">Media Sosial</h3>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                                {profile.contact.socialMediaAccounts.map((acc) =>
                                    isSafeHttpUrl(acc.handleOrUrl) ? (
                                        <Link
                                            key={acc.id}
                                            href={acc.handleOrUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-emerald-800 transition hover:border-emerald-300 hover:bg-emerald-50"
                                        >
                                            <strong className="text-slate-900">
                                                {acc.platform}:
                                            </strong>{" "}
                                            {acc.handleOrUrl}
                                        </Link>
                                    ) : (
                                        <span
                                            key={acc.id}
                                            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700"
                                        >
                                            <strong className="text-slate-900">
                                                {acc.platform}:
                                            </strong>{" "}
                                            {acc.handleOrUrl}
                                        </span>
                                    ),
                                )}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </section>
    );
}