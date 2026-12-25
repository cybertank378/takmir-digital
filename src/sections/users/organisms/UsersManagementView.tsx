"use client";

import { type SubmitEvent, useCallback, useEffect, useState } from "react";
import { UserRole } from "@/libs/enums";
import type {
  AccountDashboardStats,
  DomainUserRole,
  PublicUserDTO,
} from "@/modules/users/domain/types/UserTypes";
import { useUsersApi } from "@/modules/users/presentation/hooks/useUsersApi";
import { DeleteUserModal } from "@/sections/users/molecules/DeleteUserModal";
import { UserFormModal, type UserFormValues } from "@/sections/users/molecules/UserFormModal";
import { UsersDirectoryCard } from "@/sections/users/molecules/UsersDirectoryCard";
import { UsersHeroView } from "@/sections/users/molecules/UsersHeroView";
import { UsersManagementHeader } from "@/sections/users/molecules/UsersManagementHeader";
import { Card } from "@/shared-ui/components/Card";
import { showErrorToast, showSuccessToast } from "@/shared-ui/components/Toast";
import { UserDetailModal } from "../molecules/UserDetailModal";

export interface UsersManagementViewProps {
  readonly initialStats?: AccountDashboardStats;
  readonly initialUsers?: readonly PublicUserDTO[];
  readonly currentUserId?: string;
  readonly currentUserRole?: DomainUserRole | null;
}

const DEFAULT_STATS: AccountDashboardStats = {
  totalAccounts: 0,
  superAdminCount: 0,
  adminLtmnuCount: 0,
  pengurusMasjidCount: 0,
};

const EMPTY_FORM_VALUES: UserFormValues = {
  name: "",
  email: "",
  username: "",
  phone: "",
  password: "",
  role: UserRole.ADMIN_LTMNU,
  status: "AKTIF",
  mosqueId: "",
};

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

export function UsersManagementView({
  initialStats = DEFAULT_STATS,
  initialUsers = [],
  currentUserId,
  currentUserRole = UserRole.SUPER_ADMIN,
}: UsersManagementViewProps) {
  const canManageUsers = currentUserRole === UserRole.SUPER_ADMIN;

  const usersApi = useUsersApi() as ReturnType<typeof useUsersApi> & {
    readonly deleteUser?: (
      userId: string,
    ) => Promise<{ readonly ok: boolean; readonly message?: string }>;
  };
  const { listUsers, createUser, updateUser, deleteUser } = usersApi;

  const [stats, setStats] = useState<AccountDashboardStats>(initialStats);
  const [users, setUsers] = useState<readonly PublicUserDTO[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingUser, setEditingUser] = useState<PublicUserDTO | null>(null);
  const [deletingUser, setDeletingUser] = useState<PublicUserDTO | null>(null);
  const [viewingUser, setViewingUser] = useState<PublicUserDTO | null>(null);
  const [formValues, setFormValues] = useState<UserFormValues>(EMPTY_FORM_VALUES);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const refreshList = useCallback(
    async (q: string, r: string) => {
      if (!canManageUsers) return;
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
    [canManageUsers, listUsers],
  );

  useEffect(() => {
    if (!canManageUsers) return;
    const timer = setTimeout(() => {
      void refreshList(search, roleFilter);
    }, 250);
    return () => clearTimeout(timer);
  }, [canManageUsers, search, roleFilter, refreshList]);

  if (!canManageUsers) {
    return (
      <Card
        title="Akses Ditolak"
        subtitle="Manajemen akun pengguna hanya dapat diakses oleh Super Admin."
      >
        <p className="text-sm text-[#b91c1c]">
          Peran akun Anda saat ini tidak memiliki izin untuk mengelola data pengguna.
        </p>
      </Card>
    );
  }

  const handleFormChange = (patch: Partial<UserFormValues>) => {
    setFormValues((prev) => ({ ...prev, ...patch }));
  };

  const openCreateModal = () => {
    setFormValues(EMPTY_FORM_VALUES);
    setFormError(null);
    setEditingUser(null);
    setModalMode("create");
  };

  const openEditModal = (user: PublicUserDTO) => {
    setFormValues({
      name: user.name,
      email: user.email,
      username: user.username,
      phone: user.phone ?? "",
      password: "",
      role: user.role,
      status: user.status,
      mosqueId: user.mosqueId ?? "",
    });
    setFormError(null);
    setEditingUser(user);
    setModalMode("edit");
  };

  const closeFormModal = () => {
    setModalMode(null);
    setEditingUser(null);
    setFormError(null);
  };

  const openDeleteModal = (user: PublicUserDTO) => {
    setFormError(null);
    setDeletingUser(user);
  };

  const handleFormSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setIsSaving(true);

    try {
      if (modalMode === "create") {
        const result = await createUser({
          name: formValues.name,
          email: formValues.email,
          username: formValues.username,
          phone: formValues.phone || null,
          password: formValues.password,
          role: formValues.role,
          status: formValues.status,
          mosqueId: formValues.role === UserRole.PENGURUS_MASJID ? formValues.mosqueId : null,
        });

        if (!result.ok) {
          setFormError(result.message ?? "Gagal menambahkan akun.");
          return;
        }

        closeFormModal();
        showSuccessToast(
          `Akun @${formValues.username.trim() || formValues.name.trim()} berhasil ditambahkan.`,
        );
        await refreshList(search, roleFilter);
        return;
      }

      if (modalMode === "edit" && editingUser) {
        const result = await updateUser(editingUser.id, {
          name: formValues.name,
          phone: formValues.phone || null,
          password: formValues.password || undefined,
          role: formValues.role,
          status: formValues.status,
          mosqueId: formValues.role === UserRole.PENGURUS_MASJID ? formValues.mosqueId : null,
        });

        if (!result.ok) {
          setFormError(result.message ?? "Gagal memperbarui akun.");
          return;
        }

        const updatedUsername = editingUser.username;
        closeFormModal();
        showSuccessToast(`Akun @${updatedUsername} berhasil diperbarui.`);
        await refreshList(search, roleFilter);
      }
    } catch {
      setFormError(
        modalMode === "create"
          ? "Terjadi kesalahan saat menambahkan akun."
          : "Terjadi kesalahan saat memperbarui akun.",
      );
      showErrorToast(
        modalMode === "create" ? "Gagal menambahkan akun." : "Gagal memperbarui akun.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deletingUser) return;
    setFormError(null);

    if (deletingUser.role === UserRole.SUPER_ADMIN) {
      setFormError("Akun dengan peran Super Admin tidak dapat dihapus.");
      return;
    }

    if (currentUserId && deletingUser.id === currentUserId) {
      setFormError("Anda tidak dapat menghapus akun yang sedang digunakan.");
      return;
    }

    if (!deleteUser) {
      setFormError("Fungsi hapus akun belum tersedia di useUsersApi.");
      return;
    }

    setIsDeleting(true);
    try {
      const result = await deleteUser(deletingUser.id);
      if (!result.ok) {
        setFormError(result.message ?? "Gagal menghapus akun.");
        return;
      }

      const deletedUsername = deletingUser.username;
      setDeletingUser(null);
      showSuccessToast(`Akun @${deletedUsername} berhasil dihapus.`);
      await refreshList(search, roleFilter);
    } catch {
      setFormError("Terjadi kesalahan saat menghapus akun.");
      showErrorToast("Gagal menghapus akun.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <UsersManagementHeader onAddClick={openCreateModal} />

      <UsersHeroView stats={stats} />

      <UsersDirectoryCard
        users={users}
        search={search}
        roleFilter={roleFilter}
        roleOptions={ROLE_OPTIONS}
        isLoading={isLoading}
        currentUserId={currentUserId}
        onSearchChange={setSearch}
        onRoleFilterChange={setRoleFilter}
        onViewUser={setViewingUser}
        onEditUser={openEditModal}
        onDeleteUser={openDeleteModal}
      />

      <UserDetailModal
        user={viewingUser}
        onClose={() => setViewingUser(null)}
        onEdit={openEditModal}
      />

      <UserFormModal
        mode={modalMode}
        editingUser={editingUser}
        values={formValues}
        roleOptions={ROLE_OPTIONS}
        statusOptions={STATUS_OPTIONS}
        formError={formError}
        isSaving={isSaving}
        onChange={handleFormChange}
        onSubmit={handleFormSubmit}
        onClose={closeFormModal}
      />

      <DeleteUserModal
        user={deletingUser}
        formError={formError}
        isDeleting={isDeleting}
        onConfirm={() => void handleDeleteConfirm()}
        onClose={() => setDeletingUser(null)}
      />
    </div>
  );
}
