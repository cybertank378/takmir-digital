"use client";

import { Bell, HelpCircle, Home, KeyRound, LogOut, Menu, Search } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { type ChangeEvent, type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { UserRole } from "@/libs/enums";
import { useAuthApi } from "@/modules/auth/presentation/hooks/useAuthApi";
import type { DomainUserRole } from "@/modules/users/domain/types/UserTypes";
import { roleConfig } from "@/security/rbacConfig";
import { Button } from "@/shared-ui/components/Button";
import { Modal } from "@/shared-ui/components/Modal";
import TextField from "@/shared-ui/components/TextField";

interface AppTopbarProps {
  readonly role?: DomainUserRole;
  readonly username?: string;
  readonly email?: string;
  readonly onMenuClick?: () => void;
}

interface PageHeaderMeta {
  readonly title: string;
  readonly subtitle: string;
}

function getInitials(name?: string | null, fallback = "TD"): string {
  if (!name?.trim()) {
    return fallback;
  }

  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const second = parts[1] ?? "";
  if (parts.length === 1) {
    return first.slice(0, 2).toUpperCase();
  }

  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

function resolvePageHeader(pathname: string): PageHeaderMeta {
  if (pathname === "/dashboard/profile") {
    return {
      title: "Profil Masjid & Musholla",
      subtitle: "Lengkapi identitas, lokasi, legalitas, dan dokumen resmi masjid",
    };
  }

  if (pathname === "/dashboard/takmirs") {
    return {
      title: "Data Takmir & Amanah NU",
      subtitle: "Kelola susunan takmir masjid dan riwayat khidmah organisasi NU",
    };
  }

  if (pathname === "/dashboard/facilities") {
    return {
      title: "Data Fasilitas & Pengajuan LTMNU",
      subtitle: "Inventaris sarana prasarana masjid serta pengajuan QR Code dan Plang NU",
    };
  }

  if (pathname === "/dashboard/activities") {
    return {
      title: "Data Kegiatan & Asesmen Masjid",
      subtitle: "Pemetaan program ibadah, dakwah, pendidikan, dan pemberdayaan umat",
    };
  }

  if (pathname === "/dashboard/verifications") {
    return {
      title: "Verifikasi Pendaftaran & Data Masjid",
      subtitle: "Pemeriksaan kelengkapan profil dan rekomendasi verifikasi LTMNU",
    };
  }

  if (pathname.startsWith("/dashboard/mosques")) {
    return {
      title: "Direktori & Detail Data Masjid",
      subtitle: "Pemantauan profil, riwayat versi, dan status verifikasi masjid se-Kota Tangerang",
    };
  }

  if (pathname === "/dashboard/approvals") {
    return {
      title: "Persetujuan Akhir Verifikasi",
      subtitle: "Otorisasi akhir status Terverifikasi bagi masjid yang direkomendasikan LTMNU",
    };
  }

  if (pathname === "/dashboard/publications") {
    return {
      title: "Manajemen Publikasi Portal",
      subtitle: "Pengaturan penayangan profil masjid terverifikasi pada portal publik",
    };
  }

  if (pathname === "/dashboard/users") {
    return {
      title: "Manajemen Akun Pengguna",
      subtitle: "Kelola akun Super Admin, Admin LTMNU, dan Pengurus Masjid",
    };
  }

  if (pathname === "/dashboard/help") {
    return {
      title: "Pusat Bantuan & Panduan",
      subtitle: "Panduan penggunaan aplikasi dan alur verifikasi TakmirDigital",
    };
  }

  return {
    title: "Ringkasan Eksekutif & Aktivitas TakmirDigital",
    subtitle: "Pemantauan pendataan masjid, verifikasi LTMNU, dan status kelengkapan profil",
  };
}

export default function AppTopbar({
  role = UserRole.PENGURUS_MASJID,
  username,
  email,
  onMenuClick,
}: AppTopbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout, changePassword } = useAuthApi();

  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const handleOpenPasswordModal = () => {
    setIsOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPasswordError(null);
    setIsPasswordModalOpen(true);
  };

  const handleChangePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setIsSavingPassword(true);
    try {
      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!result.ok) {
        setPasswordError(result.message ?? "Gagal mengubah password.");
        return;
      }
      setIsPasswordModalOpen(false);
    } finally {
      setIsSavingPassword(false);
    }
  };

  const headerMeta = useMemo(() => resolvePageHeader(pathname), [pathname]);
  const initials = getInitials(username, "TD");

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>) => {
    setSearchValue(e.target.value);
  };

  const handleToggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
      router.push("/login");
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handler);
    }

    return () => {
      document.removeEventListener("mousedown", handler);
    };
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white px-4 py-3 md:px-6 print:hidden">
      <div className="flex items-center justify-between gap-4">
        {/* LEFT SECTION: PAGE TITLE */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 md:hidden"
            aria-label="Buka menu navigasi"
          >
            <Menu size={20} />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
              {headerMeta.title}
            </h1>
            <p className="hidden truncate text-xs font-medium text-slate-500 sm:block">
              {headerMeta.subtitle}
            </p>
          </div>
        </div>

        {/* RIGHT SECTION: SEARCH, BELL, AVATAR */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <div className="hidden h-11 w-56 items-center gap-2 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 transition-colors focus-within:border-[#16734f] focus-within:bg-white lg:flex xl:w-72">
            <Search size={15} className="shrink-0 text-slate-400" />
            <input
              type="text"
              value={searchValue}
              onChange={handleSearchChange}
              placeholder="Cari data masjid atau takmir..."
              className="min-w-0 flex-1 bg-transparent text-xs font-medium text-slate-700 outline-none placeholder:text-slate-400"
            />
          </div>

          <button
            type="button"
            title="Notifikasi"
            aria-label="Notifikasi"
            className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/90 bg-slate-50/70 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <Bell size={18} className="text-slate-600" />
            <span className="absolute top-2.5 right-2.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-white" />
          </button>

          {/* AVATAR DROPDOWN */}
          <div className="relative z-50" ref={dropdownRef}>
            <button
              type="button"
              onClick={handleToggleDropdown}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-[#16734f]/20 bg-[#16734f] text-xs font-extrabold text-white shadow-xs transition-transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#16734f]"
              aria-label="Menu Profil Pengguna"
            >
              {initials}
            </button>

            {isOpen ? (
              <div className="absolute right-0 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl">
                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3.5">
                  <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#16734f] text-xs font-extrabold text-white">
                    {initials}
                    <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900">
                      {username || "Pengguna"}
                    </p>
                    {email ? (
                      <p className="truncate text-[11px] font-medium text-slate-400">{email}</p>
                    ) : null}
                    <p className="truncate text-[11px] font-semibold text-[#16734f]">
                      {roleConfig[role].label}
                    </p>
                  </div>
                </div>

                <div className="py-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/dashboard");
                      setIsOpen(false);
                    }}
                    className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#eaf5ef] hover:text-[#16734f]"
                  >
                    <Home size={15} />
                    <span>Dashboard</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/dashboard/help");
                      setIsOpen(false);
                    }}
                    className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#eaf5ef] hover:text-[#16734f]"
                  >
                    <HelpCircle size={15} />
                    <span>Bantuan &amp; Panduan</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleOpenPasswordModal}
                    className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-[#eaf5ef] hover:text-[#16734f]"
                  >
                    <KeyRound size={15} />
                    <span>Ganti Password</span>
                  </button>
                </div>

                <div className="border-t border-slate-100 p-3">
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loading}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-3 text-xs font-bold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
                  >
                    <LogOut size={15} />
                    <span>{loading ? "Keluar..." : "Keluar"}</span>
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      <Modal
        open={isPasswordModalOpen}
        title="Ganti Password Akun"
        onClose={() => {
          if (!isSavingPassword) setIsPasswordModalOpen(false);
        }}
      >
        <form onSubmit={handleChangePasswordSubmit} className="flex flex-col gap-3">
          {passwordError ? (
            <div
              role="alert"
              className="rounded-lg border border-[#fecaca] bg-[#fef2f2] px-3 py-2 text-xs text-[#b91c1c]"
            >
              {passwordError}
            </div>
          ) : null}

          <TextField
            label="Password Saat Ini"
            type="password"
            required
            enablePasswordToggle
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <TextField
            label="Password Baru"
            type="password"
            required
            enablePasswordToggle
            placeholder="Minimal 12 karakter"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <TextField
            label="Konfirmasi Password Baru"
            type="password"
            required
            enablePasswordToggle
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSavingPassword}
              onClick={() => setIsPasswordModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" loading={isSavingPassword}>
              Simpan Password Baru
            </Button>
          </div>
        </form>
      </Modal>
    </header>
  );
}
