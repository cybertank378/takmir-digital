"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import { usePortalApi } from "@/modules/portal/presentation/hooks/usePortalApi";
import {
    ProfileTabNav,
    type PublicProfileTab,
} from "@/sections/public-profile/molecules/ProfileTabNav";
import { PublicMosqueQrModal } from "@/sections/public-profile/molecules/PublicMosqueQrModal";
import { PublicProfileHero } from "@/sections/public-profile/organisms/PublicProfileHero";
import { PublicProfileTabsContent } from "@/sections/public-profile/organisms/PublicProfileTabsContent";
import { Button } from "@/shared-ui/components/Button";

interface PublicProfileViewProps {
    readonly ltmnuCode: string;
    readonly initialProfile?: PublicMosqueProfileResponseDTO | null;
}

export function PublicProfileView({
    ltmnuCode,
    initialProfile = null,
}: PublicProfileViewProps) {
    const router = useRouter();
    const { loading, error, getMosqueProfile } = usePortalApi();

    const handleNavigateHome = () => {
        router.push(APP_ROUTES.HOME);
    };
    const [profile, setProfile] = useState<PublicMosqueProfileResponseDTO | null>(
        initialProfile,
    );
    const [activeTab, setActiveTab] = useState<PublicProfileTab>("profil");
    const [isQrOpen, setIsQrOpen] = useState(false);

    const loadProfile = useCallback(async () => {
        const res = await getMosqueProfile(ltmnuCode);
        if (res.ok && res.data) {
            setProfile(res.data);
        }
    }, [getMosqueProfile, ltmnuCode]);

    useEffect(() => {
        setActiveTab("profil");
        if (initialProfile) {
            setProfile(initialProfile);
            return;
        }
        setProfile(null);
        void loadProfile();
    }, [initialProfile, loadProfile]);

    const handleShare = useCallback(async () => {
        if (!profile) return;

        if (typeof navigator !== "undefined" && navigator.share) {
            try {
                await navigator.share({
                    title: profile.identity.name,
                    text: `Profil Resmi ${profile.identity.name} (${profile.identity.ltmnuCode})`,
                    url: profile.identity.publicProfileUrl,
                });
                return;
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }
            }
        }
        setIsQrOpen(true);
    }, [profile]);

    if (loading && !profile) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
                <p className="text-sm font-medium text-slate-500">
                    Memuat profil masjid...
                </p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
                <p className="text-sm font-medium text-slate-600">
                    {error ?? "Profil masjid tidak ditemukan atau belum dipublikasikan."}
                </p>
                <Button type="button" onClick={() => void loadProfile()}>
                    Coba Lagi
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 pb-16">
            <header className="border-b border-emerald-900/10 bg-emerald-900 text-white">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={handleNavigateHome}
                        className="h-auto gap-2.5 p-0 text-left text-white hover:bg-transparent hover:text-white"
                    >
                        <Image
                            src="/icon_nu.svg"
                            alt="LTMNU"
                            width={32}
                            height={32}
                            className="h-8 w-8 rounded-full bg-white p-1"
                        />
                        <div className="leading-tight">
                            <p className="text-sm font-bold tracking-wide">TAKMIR DIGITAL</p>
                            <p className="text-[11px] font-normal text-emerald-200">
                                Profil Resmi Masjid & Musholla LTMNU
                            </p>
                        </div>
                    </Button>

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleNavigateHome}
                        className="border-emerald-700 bg-emerald-800/60 text-xs font-semibold text-emerald-50 hover:bg-emerald-800 hover:text-white"
                    >
                        Direktori Masjid
                    </Button>
                </div>
            </header>

            <main className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
                <PublicProfileHero
                    key={profile.identity.id}
                    profile={profile}
                    onOpenQr={() => setIsQrOpen(true)}
                    onShare={() => void handleShare()}
                />
                <ProfileTabNav activeTab={activeTab} onChange={setActiveTab} />
                <PublicProfileTabsContent profile={profile} activeTab={activeTab} />
            </main>

            <PublicMosqueQrModal
                isOpen={isQrOpen}
                onClose={() => setIsQrOpen(false)}
                mosqueName={profile.identity.name}
                ltmnuCode={profile.identity.ltmnuCode}
                profileUrl={profile.identity.publicProfileUrl}
            />
        </div>
    );
}