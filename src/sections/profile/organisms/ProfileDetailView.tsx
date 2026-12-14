"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { useProfileApi } from "@/modules/profile/presentation/hooks/useProfileApi";
import { resolveAvatarSrc } from "@/modules/profile/presentation/utils/resolveAvatarSrc";
import { ProfileDetailCard } from "@/sections/profile/molecules/ProfileDetailCard";
import { ProfileHeroView } from "@/sections/profile/molecules/ProfileHeroView";

export interface ProfileDetailViewProps {
    readonly profile?: ProfileResponseDTO;
    readonly avatarSrc?: string | null;
    readonly uploadingAvatar?: boolean;
    readonly onUploadAvatar?: (file: File) => Promise<void>;
    readonly onRemoveAvatar?: () => Promise<void>;
    readonly onEditClick?: () => void;
    readonly onChangePasswordClick?: () => void;
}

export function ProfileDetailView({
    profile: propProfile,
    avatarSrc: propAvatarSrc,
    uploadingAvatar: propUploadingAvatar,
    onUploadAvatar: propOnUploadAvatar,
    onRemoveAvatar: propOnRemoveAvatar,
    onEditClick,
    onChangePasswordClick,
}: ProfileDetailViewProps) {
    const router = useRouter();
    const isControlled = Boolean(propProfile);

    const {
        profile: apiProfile,
        loading,
        uploadingAvatar: apiUploadingAvatar,
        error,
        fetchMyProfile,
        uploadAvatar: apiUploadAvatar,
        removeAvatar: apiRemoveAvatar,
    } = useProfileApi();

    const [avatarVersion, setAvatarVersion] = useState(0);
    const [feedback, setFeedback] = useState<string | null>(null);

    useEffect(() => {
        if (!isControlled) {
            void fetchMyProfile();
        }
    }, [isControlled, fetchMyProfile]);

    const activeProfile = propProfile ?? apiProfile;

    if (!isControlled && loading && !activeProfile) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-xs">
                Memuat profil...
            </div>
        );
    }

    if (!activeProfile) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                {error ?? "Profil pengguna tidak ditemukan."}
            </div>
        );
    }

    const uploadingAvatar = propUploadingAvatar ?? apiUploadingAvatar;

    const handleUploadAvatar = async (file: File) => {
        if (propOnUploadAvatar) {
            await propOnUploadAvatar(file);
            return;
        }
        setFeedback(null);
        const updated = await apiUploadAvatar(file);
        if (updated) {
            setAvatarVersion((v) => v + 1);
            setFeedback("Avatar berhasil diperbarui.");
        }
    };

    const handleRemoveAvatar = async () => {
        if (propOnRemoveAvatar) {
            await propOnRemoveAvatar();
            return;
        }
        setFeedback(null);
        const updated = await apiRemoveAvatar();
        if (updated) {
            setAvatarVersion((v) => v + 1);
            setFeedback("Avatar berhasil dihapus.");
        }
    };

    const handleChangePassword = onChangePasswordClick ?? (() => router.push(APP_ROUTES.RESET_PASSWORD));
    const avatarSrc =
        propAvatarSrc !== undefined
            ? propAvatarSrc
            : resolveAvatarSrc(activeProfile.avatar, avatarVersion);

    return (
        <div className="w-full min-w-0 max-w-full space-y-4 overflow-x-clip sm:space-y-6">
            {!isControlled && error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {!isControlled && feedback && (
                <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                >
                    {feedback}
                </div>
            )}

            <ProfileHeroView
                profile={activeProfile}
                avatarSrc={avatarSrc}
                uploadingAvatar={uploadingAvatar}
                onUploadAvatar={handleUploadAvatar}
                onRemoveAvatar={handleRemoveAvatar}
                onEditClick={onEditClick}
            />

            <ProfileDetailCard
                profile={activeProfile}
                onChangePasswordClick={handleChangePassword}
            />
        </div>
    );
}