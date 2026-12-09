"use client";

import type { FormEvent } from "react";
import { UserRole } from "@/libs/enums";
import type {
    DomainAccountStatus,
    DomainUserRole,
    PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";

export interface UserFormValues {
    readonly name: string;
    readonly email: string;
    readonly username: string;
    readonly phone: string;
    readonly password: string;
    readonly role: DomainUserRole;
    readonly status: DomainAccountStatus;
    readonly mosqueId: string;
}

export interface UserFormModalProps {
    readonly mode: "create" | "edit" | null;
    readonly editingUser: PublicUserDTO | null;
    readonly values: UserFormValues;
    readonly roleOptions: readonly { readonly value: string; readonly label: string }[];
    readonly statusOptions: readonly { readonly value: string; readonly label: string }[];
    readonly formError: string | null;
    readonly isSaving: boolean;
    readonly onChange: (patch: Partial<UserFormValues>) => void;
    readonly onSubmit: (event: FormEvent<HTMLFormElement>) => void;
    readonly onClose: () => void;
}

export function UserFormModal({
    mode,
    editingUser,
    values,
    roleOptions,
    statusOptions,
    formError,
    isSaving,
    onChange,
    onSubmit,
    onClose,
}: UserFormModalProps) {
    const isOpen = mode !== null;
    const isCreate = mode === "create";
    const title = isCreate ? "Tambah Akun Baru" : `Edit Akun: ${editingUser?.username ?? ""}`;

    return (
        <Modal open={isOpen} title={title} onClose={onClose}>
            <form onSubmit={onSubmit} className="flex flex-col gap-3">
                {formError ? (
                    <div
                        role="alert"
                        className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
                    >
                        {formError}
                    </div>
                ) : null}

                <TextField
                    label="Nama Lengkap"
                    required
                    value={values.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                />

                {isCreate ? (
                    <>
                        <TextField
                            label="Email"
                            type="email"
                            required
                            value={values.email}
                            onChange={(e) => onChange({ email: e.target.value })}
                        />
                        <TextField
                            label="Username"
                            required
                            value={values.username}
                            onChange={(e) => onChange({ username: e.target.value })}
                        />
                    </>
                ) : null}

                <TextField
                    label="No. HP / WhatsApp"
                    value={values.phone}
                    onChange={(e) => onChange({ phone: e.target.value })}
                />

                <TextField
                    label={isCreate ? "Password" : "Password Baru (opsional)"}
                    type="password"
                    required={isCreate}
                    placeholder={
                        isCreate
                            ? "Minimal 12 karakter"
                            : "Kosongkan jika tidak mengubah password (min. 12 karakter)"
                    }
                    value={values.password}
                    onChange={(e) => onChange({ password: e.target.value })}
                />

                <SelectField
                    label="Peran"
                    required
                    value={values.role}
                    onChange={(e) => onChange({ role: e.target.value as DomainUserRole })}
                    options={[...roleOptions]}
                />

                {values.role === UserRole.PENGURUS_MASJID ? (
                    <TextField
                        label="ID Masjid (UUID)"
                        required
                        value={values.mosqueId}
                        onChange={(e) => onChange({ mosqueId: e.target.value })}
                    />
                ) : null}

                <SelectField
                    label="Status Akun"
                    required
                    value={values.status}
                    onChange={(e) => onChange({ status: e.target.value as DomainAccountStatus })}
                    options={[...statusOptions]}
                />

                <div className="mt-2 flex justify-end gap-2">
                    <Button variant="outline" onClick={onClose}>
                        Batal
                    </Button>
                    <Button type="submit" loading={isSaving}>
                        {isCreate ? "Simpan Akun" : "Simpan Perubahan"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}