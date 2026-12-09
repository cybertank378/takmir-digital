"use client";

import type { PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";

export interface DeleteUserModalProps {
    readonly user: PublicUserDTO | null;
    readonly formError: string | null;
    readonly isDeleting: boolean;
    readonly onConfirm: () => void;
    readonly onClose: () => void;
}

export function DeleteUserModal({
    user,
    formError,
    isDeleting,
    onConfirm,
    onClose,
}: DeleteUserModalProps) {
    return (
        <Modal
            open={Boolean(user)}
            title="Konfirmasi Hapus Akun"
            onClose={() => {
                if (!isDeleting) onClose();
            }}
        >
            <div className="flex flex-col gap-4">
                {formError ? (
                    <div
                        role="alert"
                        className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
                    >
                        {formError}
                    </div>
                ) : null}

                <p className="text-sm text-[#172b24]">
                    Apakah Anda yakin ingin menghapus akun{" "}
                    <span className="font-semibold">{user?.name ?? ""}</span> (@{user?.username ?? ""})?
                    Tindakan ini tidak dapat dibatalkan.
                </p>

                <div className="flex justify-end gap-2">
                    <Button variant="outline" disabled={isDeleting} onClick={onClose}>
                        Batal
                    </Button>
                    <Button loading={isDeleting} onClick={onConfirm}>
                        Ya, Hapus Akun
                    </Button>
                </div>
            </div>
        </Modal>
    );
}