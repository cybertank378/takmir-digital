"use client";

import { Pencil, Plus, Search } from "lucide-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import { UserRole } from "@/libs/enums";
import type {
  AccountDashboardStats,
  DomainAccountStatus,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { useUsersApi } from "@/modules/users/presentation/hooks/useUsersApi";
import { UsersHeroView } from "@/sections/users/molecules/UsersHeroView";
import { Badge, type BadgeVariant } from "@/shared-ui/components/Badge";
import { Button } from "@/shared-ui/components/Button";
import { Card } from "@/shared-ui/components/Card";
import { ModalDialog } from "@/shared-ui/components/ModalDialog";
import { SelectField } from "@/shared-ui/components/SelectField";
import { TextInput } from "@/shared-ui/components/TextInput";

interface UsersManagementViewProps {
  readonly initialStats: AccountDashboardStats;
  readonly initialUsers: readonly PublicUserDTO[];
}

const ROLE_OPTIONS = [
  { value: UserRole.SUPER_ADMIN, label: "Super Admin" },
  { value: UserRole.ADMIN_LTMNU, label: "Admin LTMNU" },
  { value: UserRole.PENGURUS_MASJID, label: "Pengurus Masjid" },
];

const STATUS_OPTIONS = [
  { value: "AKTIF", label: "Aktif" },
  { value: "NONAKTIF", label: "Nonaktif" },
  { value: "MENUNGGU_VERIFIKASI_EMAIL", label: "Menunggu Verifikasi Email" },
  { value: "DITOLAK", label: "Ditolak" },
];

function statusBadgeVariant(status: DomainAccountStatus): BadgeVariant {
  if (status === "AKTIF") return "active";
  if (status === "MENUNGGU_VERIFIKASI_EMAIL" || status === "MENUNGGU_PERSETUJUAN") {
    return "warning";
  }
  if (status === "DITOLAK" || status === "NONAKTIF") return "danger";
  return "neutral";
}

export function UsersManagementView({ initialStats, initialUsers }: UsersManagementViewProps) {
  const { listUsers, createUser, updateUser } = useUsersApi();
  const [stats, setStats] = useState<AccountDashboardStats>(initialStats);
  const [users, setUsers] = useState<readonly PublicUserDTO[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<PublicUserDTO | null>(null);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<DomainUserRole>(UserRole.ADMIN_LTMNU);
  const [status, setStatus] = useState<DomainAccountStatus>("AKTIF");
  const [mosqueId, setMosqueId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const refreshList = useCallback(
    async (q: string, r: string) => {
      setIsLoading(true);
      try {
        const result = await listUsers(q, r);
        if (result.ok) {
          setStats(result.data.stats);
          setUsers(result.data.users);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [listUsers],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void refreshList(search, roleFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, roleFilter, refreshList]);

  const openCreateModal = () => {
    setName("");
    setEmail("");
    setUsername("");
    setPhone("");
    setPassword("");
    setRole(UserRole.ADMIN_LTMNU);
    setStatus("AKTIF");
    setMosqueId("");
    setFormError(null);
    setIsCreateOpen(true);
  };

  const openEditModal = (user: PublicUserDTO) => {
    setName(user.name);
    setPhone(user.phone ?? "");
    setPassword("");
    setRole(user.role);
    setStatus(user.status);
    setMosqueId(user.mosqueId ?? "");
    setFormError(null);
    setEditingUser(user);
  };

  const handleCreateSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);

    try {
      const result = await createUser({
        name,
        email,
        username,
        phone: phone || null,
        password,
        role,
        status,
        mosqueId: role === UserRole.PENGURUS_MASJID ? mosqueId : null,
      });

      if (!result.ok) {
        setFormError(result.message ?? "Gagal menambahkan akun.");
        return;
      }

      setIsCreateOpen(false);
      await refreshList(search, roleFilter);
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingUser) return;
    setFormError(null);
    setIsSaving(true);

    try {
      const result = await updateUser(editingUser.id, {
        name,
        phone: phone || null,
        password: password || undefined,
        role,
        status,
        mosqueId: role === UserRole.PENGURUS_MASJID ? mosqueId : null,
      });

      if (!result.ok) {
        setFormError(result.message ?? "Gagal memperbarui akun.");
        return;
      }

      setEditingUser(null);
      await refreshList(search, roleFilter);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#172b24]">Manajemen Akun Pengguna</h1>
          <p className="text-sm text-[#64748b]">
            Kelola akun Super Admin, Admin LTMNU, dan Pengurus Masjid Kota Tangerang.
          </p>
        </div>
        <Button
          onClick={openCreateModal}
          leftIcon={<Plus className="h-4 w-4" strokeWidth={1.75} />}
        >
          Tambah Akun
        </Button>
      </div>

      <UsersHeroView stats={stats} />

      {/* Filter & Table */}
      <Card
        title="Daftar Akun Terdaftar"
        subtitle={isLoading ? "Memuat data..." : `Menampilkan ${users.length} akun`}
      >
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <TextInput
              label="Cari Akun"
              placeholder="Cari nama, email, atau username..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Search
              className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 text-[#64748b]"
              strokeWidth={1.75}
            />
          </div>
          <SelectField
            label="Filter Peran"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            options={[{ value: "", label: "Semua Peran" }, ...ROLE_OPTIONS]}
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-[#e2e8f0] text-xs font-semibold text-[#64748b]">
                <th className="py-3 pr-4">Nama & Username</th>
                <th className="py-3 pr-4">Email</th>
                <th className="py-3 pr-4">Peran</th>
                <th className="py-3 pr-4">Masjid</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-[#64748b]">
                    Tidak ada akun yang sesuai dengan filter pencarian.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-[#e2e8f0] last:border-b-0">
                    <td className="py-3 pr-4">
                      <p className="font-medium text-[#172b24]">{user.name}</p>
                      <p className="text-xs text-[#64748b]">@{user.username}</p>
                    </td>
                    <td className="py-3 pr-4 text-[#172b24]">{user.email}</td>
                    <td className="py-3 pr-4">
                      <Badge variant="info">{user.role}</Badge>
                    </td>
                    <td className="py-3 pr-4 text-[#64748b]">{user.mosqueName ?? "-"}</td>
                    <td className="py-3 pr-4">
                      <Badge variant={statusBadgeVariant(user.status)}>{user.status}</Badge>
                    </td>
                    <td className="py-3 text-right">
                      <Button
                        variant="outline"
                        onClick={() => openEditModal(user)}
                        leftIcon={<Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />}
                      >
                        Edit
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Modal Tambah Akun */}
      <ModalDialog
        isOpen={isCreateOpen}
        title="Tambah Akun Baru"
        onClose={() => setIsCreateOpen(false)}
      >
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3">
          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
            >
              {formError}
            </div>
          ) : null}

          <TextInput
            label="Nama Lengkap"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextInput
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextInput
            label="Username"
            required
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <TextInput
            label="No. HP / WhatsApp"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <TextInput
            label="Password Baru (opsional)"
            type="password"
            placeholder="Kosongkan jika tidak mengubah password (min. 12 karakter)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <TextInput
            label="Password"
            type="password"
            required
            placeholder="Minimal 12 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <SelectField
            label="Peran"
            required
            value={role}
            onChange={(e) => setRole(e.target.value as DomainUserRole)}
            options={ROLE_OPTIONS}
          />
          {role === UserRole.PENGURUS_MASJID ? (
            <TextInput
              label="ID Masjid (UUID)"
              required
              value={mosqueId}
              onChange={(e) => setMosqueId(e.target.value)}
            />
          ) : null}
          <SelectField
            label="Status Akun"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value as DomainAccountStatus)}
            options={STATUS_OPTIONS}
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Simpan Akun
            </Button>
          </div>
        </form>
      </ModalDialog>

      {/* Modal Edit Akun */}
      <ModalDialog
        isOpen={Boolean(editingUser)}
        title={`Edit Akun: ${editingUser?.username ?? ""}`}
        onClose={() => setEditingUser(null)}
      >
        <form onSubmit={handleEditSubmit} className="flex flex-col gap-3">
          {formError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
            >
              {formError}
            </div>
          ) : null}

          <TextInput
            label="Nama Lengkap"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <TextInput
            label="No. HP / WhatsApp"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <TextInput
            label="Password Baru (opsional)"
            type="password"
            placeholder="Kosongkan jika tidak mengubah password (min. 12 karakter)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <SelectField
            label="Peran"
            required
            value={role}
            onChange={(e) => setRole(e.target.value as DomainUserRole)}
            options={ROLE_OPTIONS}
          />
          {role === UserRole.PENGURUS_MASJID ? (
            <TextInput
              label="ID Masjid (UUID)"
              required
              value={mosqueId}
              onChange={(e) => setMosqueId(e.target.value)}
            />
          ) : null}
          <SelectField
            label="Status Akun"
            required
            value={status}
            onChange={(e) => setStatus(e.target.value as DomainAccountStatus)}
            options={STATUS_OPTIONS}
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingUser(null)}>
              Batal
            </Button>
            <Button type="submit" isLoading={isSaving}>
              Simpan Perubahan
            </Button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
