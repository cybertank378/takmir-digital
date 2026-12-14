"use client";

import { Plus } from "lucide-react";
import { Button } from "@/shared-ui/components/Button";

export interface UsersManagementHeaderProps {
    readonly title?: string;
    readonly description?: string;
    readonly onAddClick: () => void;
}

export function UsersManagementHeader({
    title = "Manajemen Akun Pengguna",
    description = "Kelola akun Super Admin, Admin LTMNU, dan Pengurus Masjid Kota Tangerang.",
    onAddClick,
}: UsersManagementHeaderProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h1 className="text-xl font-semibold text-[#172b24]">{title}</h1>
                <p className="text-sm text-[#64748b]">{description}</p>
            </div>
            <Button
                onClick={onAddClick}
                leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
            >
                Tambah Akun
            </Button>
        </div>
    );
}