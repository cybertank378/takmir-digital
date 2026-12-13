"use client";

import { useCallback, useState } from "react";
import type { UpdateProfileRequestDTO } from "@/modules/profile/domain/dto/ProfileRequestDTO";
import type { ProfileResponseDTO } from "@/modules/profile/domain/dto/ProfileResponseDTO";

interface ApiEnvelope<T> {
    readonly ok?: boolean;
    readonly data?: T;
    readonly message?: string;
}

async function requestJson<T>(input: string, init?: RequestInit): Promise<T> {
    const response = await fetch(input, {
        credentials: "include",
        ...init,
    });

    const payload = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;

    if (!response.ok || payload?.ok === false) {
        throw new Error(payload?.message || `Permintaan gagal (HTTP ${response.status}).`);
    }

    if (!payload?.data) {
        throw new Error("Respons data tidak ditemukan.");
    }

    return payload.data;
}

function broadcastProfileUpdated(profile: ProfileResponseDTO): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(new CustomEvent<ProfileResponseDTO>("profile:updated", { detail: profile }));
}

export function useProfileApi() {
    const [profile, setProfile] = useState<ProfileResponseDTO | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [saving, setSaving] = useState<boolean>(false);
    const [uploadingAvatar, setUploadingAvatar] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const fetchMyProfile = useCallback(async (): Promise<ProfileResponseDTO | null> => {
        setLoading(true);
        setError(null);
        try {
            const nextProfile = await requestJson<ProfileResponseDTO>("/api/profile/me", {
                method: "GET",
            });
            setProfile(nextProfile);
            return nextProfile;
        } catch (err) {
            const message = err instanceof Error ? err.message : "Gagal memuat profil.";
            setError(message);
            return null;
        } finally {
            setLoading(false);
        }
    }, []);

    const updateMyProfile = useCallback(
        async (payload: UpdateProfileRequestDTO): Promise<ProfileResponseDTO | null> => {
            setSaving(true);
            setError(null);
            try {
                const updatedProfile = await requestJson<ProfileResponseDTO>("/api/profile/me", {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(payload),
                });
                setProfile(updatedProfile);
                broadcastProfileUpdated(updatedProfile);
                return updatedProfile;
            } catch (err) {
                const message = err instanceof Error ? err.message : "Gagal memperbarui profil.";
                setError(message);
                return null;
            } finally {
                setSaving(false);
            }
        },
        [],
    );

    const uploadAvatar = useCallback(
        async (file: File): Promise<ProfileResponseDTO | null> => {
            setUploadingAvatar(true);
            setError(null);
            try {
                const formData = new FormData();
                formData.append("file", file);

                const updatedProfile = await requestJson<ProfileResponseDTO>("/api/profile/me/avatar", {
                    method: "POST",
                    body: formData,
                });
                setProfile(updatedProfile);
                broadcastProfileUpdated(updatedProfile);
                return updatedProfile;
            } catch (err) {
                const message = err instanceof Error ? err.message : "Gagal mengunggah avatar.";
                setError(message);
                return null;
            } finally {
                setUploadingAvatar(false);
            }
        },
        [],
    );

    const removeAvatar = useCallback(async (): Promise<ProfileResponseDTO | null> => {
        setUploadingAvatar(true);
        setError(null);
        try {
            const updatedProfile = await requestJson<ProfileResponseDTO>("/api/profile/me/avatar", {
                method: "DELETE",
            });
            setProfile(updatedProfile);
            return updatedProfile;
        } catch (err) {
            const message = err instanceof Error ? err.message : "Gagal menghapus avatar.";
            setError(message);
            return null;
        } finally {
            setUploadingAvatar(false);
        }
    }, []);

    return {
        profile,
        loading,
        saving,
        uploadingAvatar,
        error,
        fetchMyProfile,
        updateMyProfile,
        uploadAvatar,
        removeAvatar,
    };
}