"use client";

import type { PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import { Badge } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";

export interface UserDetailModalProps {
    readonly user: PublicUserDTO | null;
    readonly onClose: () => void;
    readonly onEdit?: (user: PublicUserDTO) => void;
}

function formatDateTime(value: Date | string | null | undefined): string {
    if (!value) return "-";
    const parsed = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(parsed.getTime())) {
        return typeof value === "string" ? value : "-";
    }
    return new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
    }).format(parsed);
}

export function UserDetailModal({ user, onClose, onEdit }: UserDetailModalProps) {
    return (
        <Modal
            open={Boolean(user)}
            title={user ? `Detail Akun: @${user.username}` : "Detail Akun"}
            onClose={onClose}
        >
            {user ? (
                <div className="flex flex-col gap-4 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-3">
                        <div>
                            <p className="font-semibold text-[#172b24]">{user.name}</p>
                            <p className="text-xs text-[#64748b]">{user.email}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            <Badge variant="info">{user.role}</Badge>
                            <Badge variant={user.status === "AKTIF" ? "active" : "neutral"}>
                                {user.status}
                            </Badge>
                        </div>
                    </div>

                    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">Username</dt>
                            <dd className="mt-0.5 font-medium text-[#172b24]">@{user.username}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">No. HP / WhatsApp</dt>
                            <dd className="mt-0.5 text-[#172b24]">{user.phone ?? "-"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">Masjid</dt>
                            <dd className="mt-0.5 text-[#172b24]">{user.mosqueName ?? "-"}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">Verifikasi Email</dt>
                            <dd className="mt-0.5 text-[#172b24]">{formatDateTime(user.emailVerifiedAt)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">Login Terakhir</dt>
                            <dd className="mt-0.5 text-[#172b24]">{formatDateTime(user.lastLoginAt)}</dd>
                        </div>
                        <div>
                            <dt className="text-xs font-medium text-[#64748b]">Dibuat Pada</dt>
                            <dd className="mt-0.5 text-[#172b24]">{formatDateTime(user.createdAt)}</dd>
                        </div>
                    </dl>

                    <div className="mt-2 flex justify-end gap-2">
                        <Button variant="outline" onClick={onClose}>
                            Tutup
                        </Button>
                        {onEdit ? (
                            <Button
                                onClick={() => {
                                    const target = user;
                                    onClose();
                                    onEdit(target);
                                }}
                            >
                                Edit Akun
                            </Button>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </Modal>
    );
}