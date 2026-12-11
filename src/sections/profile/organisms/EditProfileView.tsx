"use client";

import { useEffect, useState } from "react";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { useProfileApi } from "@/modules/profile/presentation/hooks/useProfileApi";
import { resolveAvatarSrc } from "@/modules/profile/presentation/utils/resolveAvatarSrc";
import { ProfileFormView } from "@/sections/profile/molecules/ProfileFormView";
import { ProfileHeroView } from "@/sections/profile/molecules/ProfileHeroView";

export interface EditProfileViewProps {
    readonly profile?: ProfileResponseDTO;
    readonly avatarSrc?: string | null;
    readonly saving?: boolean;
    readonly uploadingAvatar?: boolean;
    readonly onUploadAvatar?: (file: File) => Promise<void>;
    readonly onRemoveAvatar?: () => Promise<void>;
    readonly onSubmit?: (payload: UpdateProfileRequestDTO) => Promise<void>;
    readonly onCancel?: () => void;
}

export function EditProfileView({
    profile: propProfile,
    avatarSrc: propAvatarSrc,
    saving: propSaving,
    uploadingAvatar: propUploadingAvatar,
    onUploadAvatar: propOnUploadAvatar,
    onRemoveAvatar: propOnRemoveAvatar,
    onSubmit: propOnSubmit,
    onCancel,
}: EditProfileViewProps) {
    const isControlled = Boolean(propProfile);

    const {
        profile: apiProfile,
        loading,
        saving: apiSaving,
        uploadingAvatar: apiUploadingAvatar,
        error,
        fetchMyProfile,
        updateMyProfile,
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

    const saving = propSaving ?? apiSaving;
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

    const handleSubmit = async (payload: UpdateProfileRequestDTO) => {
        if (propOnSubmit) {
            await propOnSubmit(payload);
            return;
        }
        setFeedback(null);
        const updated = await updateMyProfile(payload);
        if (updated) {
            setFeedback("Profil berhasil disimpan.");
        }
    };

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
            />

            <ProfileFormView
                profile={activeProfile}
                saving={saving}
                onSubmit={handleSubmit}
                onCancel={onCancel}
            />
        </div>
    );
}