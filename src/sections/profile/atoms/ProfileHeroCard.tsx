"use client";

import type { ReactNode } from "react";
import Avatar from "@/shared-ui/components/Avatar";

export interface ProfileHeroCardProps {
    readonly name?: string | null;
    readonly username?: string | null;
    readonly email?: string | null;
    readonly role?: string | null;
    readonly code?: string | null;
    readonly avatarSrc?: string | null;
    readonly formatHint?: string;
    readonly actions?: ReactNode;
}

export function ProfileHeroCard({
    name,
    username,
    email,
    role,
    code,
    avatarSrc,
    formatHint = "JPG, PNG, atau WebP • Maks. 2 MB",
    actions,
}: ProfileHeroCardProps) {
    const displayName = name?.trim() || username?.trim() || email?.trim() || "Pengguna";

    return (
        <section className="w-full min-w-0 overflow-hidden rounded-2xl border border-emerald-950/20 shadow-xs">
            <div
                style={{
                    background: "linear-gradient(125deg, #064e3b 0%, #065f46 55%, #047857 100%)",
                }}
                className="flex w-full min-w-0 flex-col gap-4 p-4 text-white sm:p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6"
            >
                <div className="flex w-full min-w-0 flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="shrink-0">
                        <Avatar
                            name={displayName}
                            image={avatarSrc ?? null}
                            size="xl"
                            className="border-2 border-white/25 bg-emerald-950/50 text-white"
                        />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h2 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                                {displayName}
                            </h2>
                            {role && (
                                <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-0.5 text-xs font-semibold text-white">
                                    {role}
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-emerald-100 sm:text-sm">
                            {username && (
                                <span className="font-medium text-white">@{username}</span>
                            )}
                            {username && email && <span className="text-emerald-200/70">•</span>}
                            {email && <span className="text-emerald-50">{email}</span>}
                        </div>

                        {code && (
                            <p className="text-xs text-emerald-100/85">
                                ID Profil:{" "}
                                <span className="font-mono font-medium text-white">
                                    {code}
                                </span>
                            </p>
                        )}
                    </div>
                </div>

                {actions && (
                    <div className="flex w-full min-w-0 flex-col gap-1.5 lg:w-auto lg:items-end">
                        <div className="flex w-full min-w-0 flex-wrap items-center gap-2 lg:w-auto lg:justify-end">
                            {actions}
                        </div>
                        <p className="text-xs text-emerald-100/85">{formatHint}</p>
                    </div>
                )}
            </div>
        </section>
    );
}