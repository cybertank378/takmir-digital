"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { APP_ROUTES } from "@/libs/Constants";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import { useProfileApi } from "@/modules/profile/presentation/hooks/useProfileApi";
import { resolveAvatarSrc } from "@/modules/profile/presentation/utils/resolveAvatarSrc";
import { EditProfileView } from "@/sections/profile/organisms/EditProfileView";
import { ProfileDetailView } from "@/sections/profile/organisms/ProfileDetailView";

export interface ProfileViewProps {
    readonly onChangePasswordClick?: () => void;
}

export function ProfileView({ onChangePasswordClick }: ProfileViewProps) {
    const router = useRouter();

    const {
        profile,
        loading,
        saving,
        uploadingAvatar,
        error,
        fetchMyProfile,
        updateMyProfile,
        uploadAvatar,
        removeAvatar,
    } = useProfileApi();

    const [avatarVersion, setAvatarVersion] = useState(0);
    const [feedback, setFeedback] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        void fetchMyProfile();
    }, [fetchMyProfile]);

    if (loading && !profile) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600 shadow-xs">
                Memuat data profil...
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
                {error ?? "Profil pengguna tidak ditemukan."}
            </div>
        );
    }

    const handleUploadAvatar = async (file: File) => {
        setFeedback(null);
        const updated = await uploadAvatar(file);
        if (updated) {
            setAvatarVersion((v) => v + 1);
            setFeedback("Avatar profil berhasil diperbarui.");
        }
    };

    const handleRemoveAvatar = async () => {
        setFeedback(null);
        const updated = await removeAvatar();
        if (updated) {
            setAvatarVersion((v) => v + 1);
            setFeedback("Avatar profil berhasil dihapus.");
        }
    };

    const handleSaveProfile = async (payload: UpdateProfileRequestDTO) => {
        setFeedback(null);
        const updated = await updateMyProfile(payload);
        if (updated) {
            setFeedback("Perubahan profil berhasil disimpan.");
            setIsEditing(false);
        }
    };

    const handleChangePassword = onChangePasswordClick ?? (() => router.push(APP_ROUTES.RESET_PASSWORD));
    const avatarSrc = resolveAvatarSrc(profile.avatar, avatarVersion);

    return (
        <div className="w-full min-w-0 max-w-full space-y-4">
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    {error}
                </div>
            )}

            {feedback && (
                <div
                    role="status"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
                >
                    {feedback}
                </div>
            )}

            {isEditing ? (
                <EditProfileView
                    profile={profile}
                    avatarSrc={avatarSrc}
                    saving={saving}
                    uploadingAvatar={uploadingAvatar}
                    onUploadAvatar={handleUploadAvatar}
                    onRemoveAvatar={handleRemoveAvatar}
                    onSubmit={handleSaveProfile}
                    onCancel={() => {
                        setFeedback(null);
                        setIsEditing(false);
                    }}
                />
            ) : (
                <ProfileDetailView
                    profile={profile}
                    avatarSrc={avatarSrc}
                    uploadingAvatar={uploadingAvatar}
                    onUploadAvatar={handleUploadAvatar}
                    onRemoveAvatar={handleRemoveAvatar}
                    onEditClick={() => {
                        setFeedback(null);
                        setIsEditing(true);
                    }}
                    onChangePasswordClick={handleChangePassword}
                />
            )}
        </div>
    );
}