"use client";

import { ArrowLeft, Save } from "lucide-react";
import { type FormEvent, useState } from "react";
import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import TextField from "@/shared-ui/components/TextField";

interface MosqueProfileStep5SocialMediaProps {
    readonly profile: MosqueProfileDTO;
    readonly isSaving: boolean;
    readonly onSave: (payload: unknown) => Promise<boolean>;
    readonly onPrev: () => void;
}

export function MosqueProfileStep5SocialMedia({
    profile,
    isSaving,
    onSave,
    onPrev,
}: MosqueProfileStep5SocialMediaProps) {
    const getSocial = (platform: string) =>
        profile.socialMedia.find((s) => s.platform === platform)?.handleOrUrl ?? "";

    const [website, setWebsite] = useState(getSocial("WEBSITE"));
    const [youtube, setYoutube] = useState(getSocial("YOUTUBE"));
    const [facebook, setFacebook] = useState(getSocial("FACEBOOK"));
    const [instagram, setInstagram] = useState(getSocial("INSTAGRAM"));
    const [xHandle, setXHandle] = useState(getSocial("X"));
    const [threads, setThreads] = useState(getSocial("THREADS"));
    const [tiktok, setTiktok] = useState(getSocial("TIKTOK"));

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        await onSave({
            step: 5,
            socialMedia: [
                { platform: "WEBSITE", handleOrUrl: website },
                { platform: "YOUTUBE", handleOrUrl: youtube },
                { platform: "FACEBOOK", handleOrUrl: facebook },
                { platform: "INSTAGRAM", handleOrUrl: instagram },
                { platform: "X", handleOrUrl: xHandle },
                { platform: "THREADS", handleOrUrl: threads },
                { platform: "TIKTOK", handleOrUrl: tiktok },
            ],
        });
    };

    return (
        <Card title="Bagian 5: Media Sosial Resmi Masjid">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <TextField
                        label="Website Resmi"
                        placeholder="https://masjid.or.id"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                    />
                    <TextField
                        label="YouTube"
                        placeholder="@namamasjid"
                        value={youtube}
                        onChange={(e) => setYoutube(e.target.value)}
                    />
                    <TextField
                        label="Facebook"
                        value={facebook}
                        onChange={(e) => setFacebook(e.target.value)}
                    />
                    <TextField
                        label="Instagram"
                        placeholder="@namamasjid"
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                    />
                    <TextField
                        label="X (Twitter)"
                        value={xHandle}
                        onChange={(e) => setXHandle(e.target.value)}
                    />
                    <TextField
                        label="Threads"
                        value={threads}
                        onChange={(e) => setThreads(e.target.value)}
                    />
                    <TextField label="TikTok" value={tiktok} onChange={(e) => setTiktok(e.target.value)} />
                </div>

                <div className="flex flex-wrap justify-between gap-2 pt-2">
                    <Button
                        variant="outline"
                        onClick={onPrev}
                        leftIcon={<ArrowLeft className="h-4 w-4" strokeWidth={1.75} />}
                    >
                        Sebelumnya
                    </Button>
                    <Button
                        type="submit"
                        loading={isSaving}
                        leftIcon={<Save className="h-4 w-4" strokeWidth={1.75} />}
                    >
                        Simpan Draf Tahap 5
                    </Button>
                </div>
            </form>
        </Card>
    );
}