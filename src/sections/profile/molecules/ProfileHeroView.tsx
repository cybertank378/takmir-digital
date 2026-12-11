"use client";

import { Pencil, Trash2 } from "lucide-react";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";
import { ProfileHeroCard } from "@/sections/profile/atoms/ProfileHeroCard";
import { Button } from "@/shared-ui/components/Button";
import { UploadButton } from "@/shared-ui/components/UploadButton";

export interface ProfileHeroViewProps {
    readonly profile: ProfileResponseDTO;
    readonly avatarSrc: string | null;
    readonly uploadingAvatar: boolean;
    readonly onUploadAvatar: (file: File) => Promise<void>;
    readonly onRemoveAvatar: () => Promise<void>;
    readonly onEditClick?: () => void;
}

export function ProfileHeroView({
    profile,
    avatarSrc,
    uploadingAvatar,
    onUploadAvatar,
    onRemoveAvatar,
    onEditClick,
}: ProfileHeroViewProps) {
    const handleUpload = async (file: File, onProgress: (percent: number) => void) => {
        onProgress(30);
        try {
            await onUploadAvatar(file);
            onProgress(100);
        } catch {
            onProgress(0);
        }
    };

    const hasAvatar = Boolean(profile.avatar);

    return (
        <ProfileHeroCard
            name={profile.name}
            username={profile.username}
            email={profile.email}
            role={profile.role}
            code={profile.code}
            avatarSrc={avatarSrc}
            actions={
                <div className="flex w-full min-w-0 flex-wrap items-center gap-2 @xl:w-auto">
                    <UploadButton
                        accept="image/jpeg,image/png,image/webp"
                        loading={uploadingAvatar}
                        hasImage={hasAvatar}
                        label={hasAvatar ? "Ganti Avatar" : "Unggah Avatar"}
                        onUpload={handleUpload}
                    />
                    {hasAvatar && (
                        <Button
                            type="button"
                            variant="primary"
                            disabled={uploadingAvatar}
                            onClick={() => void onRemoveAvatar()}
                            leftIcon={<Trash2 className="h-4 w-4 shrink-0" />}
                        >
                            Hapus
                        </Button>
                    )}
                    {onEditClick && (
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={onEditClick}
                            leftIcon={<Pencil className="h-4 w-4 shrink-0" />}
                        >
                            Edit Profil
                        </Button>
                    )}
                </div>
            }
        />
    );
}