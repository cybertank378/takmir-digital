"use client";

import { Eye, Pencil, Search, Trash2 } from "lucide-react";
import type { DomainAccountStatus, PublicUserDTO } from "@/modules/users/domain/types/UserTypes";
import { Badge, type BadgeVariant } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { SelectField } from "@/shared-ui/components/SelectField";
import TextField from "@/shared-ui/components/TextField";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeaderCell,
    TableRow,
} from "@/shared-ui/components/Table";

export interface UsersDirectoryCardProps {
    readonly users: readonly PublicUserDTO[];
    readonly search: string;
    readonly roleFilter: string;
    readonly roleOptions: readonly { readonly value: string; readonly label: string }[];
    readonly isLoading: boolean;
    readonly currentUserId?: string;
    readonly onSearchChange: (value: string) => void;
    readonly onRoleFilterChange: (value: string) => void;
    readonly onViewUser: (user: PublicUserDTO) => void;
    readonly onEditUser: (user: PublicUserDTO) => void;
    readonly onDeleteUser: (user: PublicUserDTO) => void;
}

function statusBadgeVariant(status: DomainAccountStatus): BadgeVariant {
    if (status === "AKTIF") return "active";
    if (status === "MENUNGGU_VERIFIKASI_EMAIL" || status === "MENUNGGU_PERSETUJUAN") {
        return "warning";
    }
    if (status === "DITOLAK" || status === "NONAKTIF") return "danger";
    return "neutral";
}

export function UsersDirectoryCard({
    users,
    search,
    roleFilter,
    roleOptions,
    isLoading,
    currentUserId,
    onSearchChange,
    onRoleFilterChange,
    onViewUser,
    onEditUser,
    onDeleteUser,
}: UsersDirectoryCardProps) {
    return (
        <Card
            title="Daftar Akun Terdaftar"
            subtitle={isLoading ? "Memuat data..." : `Menampilkan ${users.length} akun`}
        >
            <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                <div className="relative md:col-span-2">
                    <TextField
                        label="Cari Akun"
                        placeholder="Cari nama, email, atau username..."
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                    />
                    <Search
                        className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-[#64748b]"
                        strokeWidth={1.75}
                    />
                </div>
                <SelectField
                    label="Filter Peran"
                    value={roleFilter}
                    onChange={(e) => onRoleFilterChange(e.target.value)}
                    options={[{ value: "", label: "Semua Peran" }, ...roleOptions]}
                />
            </div>

            <Table>
                <TableHead>
                    <TableRow>
                        <TableHeaderCell>Nama &amp; Username</TableHeaderCell>
                        <TableHeaderCell>Email</TableHeaderCell>
                        <TableHeaderCell>Peran</TableHeaderCell>
                        <TableHeaderCell>Masjid</TableHeaderCell>
                        <TableHeaderCell>Status</TableHeaderCell>
                        <TableHeaderCell className="text-right">Aksi</TableHeaderCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {users.length === 0 ? (
                        <TableRow>
                            <TableCell colSpan={6} className="py-8 text-center text-[#64748b]">
                                Tidak ada akun yang sesuai dengan filter pencarian.
                            </TableCell>
                        </TableRow>
                    ) : (
                        users.map((user) => {
                            const isSelf = currentUserId !== undefined && user.id === currentUserId;
                            return (
                                <TableRow key={user.id}>
                                    <TableCell>
                                        <p className="font-medium text-[#172b24]">{user.name}</p>
                                        <p className="text-xs text-[#64748b]">@{user.username}</p>
                                    </TableCell>
                                    <TableCell className="text-[#172b24]">{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant="info">{user.role}</Badge>
                                    </TableCell>
                                    <TableCell className="text-[#64748b]">{user.mosqueName ?? "-"}</TableCell>
                                    <TableCell>
                                        <Badge variant={statusBadgeVariant(user.status)}>{user.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="inline-flex items-center justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                onClick={() => onViewUser(user)}
                                                leftIcon={<Eye className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                            >
                                                View
                                            </Button>
                                            <Button
                                                variant="outline"
                                                onClick={() => onEditUser(user)}
                                                leftIcon={<Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                            >
                                                Edit
                                            </Button>
                                            <Button
                                                variant="outline"
                                                disabled={isSelf}
                                                title={
                                                    isSelf
                                                        ? "Akun yang sedang digunakan tidak dapat dihapus"
                                                        : undefined
                                                }
                                                onClick={() => onDeleteUser(user)}
                                                leftIcon={<Trash2 className="h-3.5 w-3.5" strokeWidth={1.75} />}
                                            >
                                                Hapus
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })
                    )}
                </TableBody>
            </Table>
        </Card>
    );
}