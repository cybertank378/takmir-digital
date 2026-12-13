import { ProfileSection } from "@/sections/profile/pages/ProfileSection";

export default function AccountProfilePage() {
    return (
        <section className="min-h-full bg-[#f4f7f5] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto mb-5">
                <p className="text-xs font-medium text-slate-500">Dashboard / Profil Akun</p>
                <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-slate-900">
                    Profil Akun
                </h1>
                <p className="text-sm text-slate-600">
                    Kelola informasi pribadi, foto profil, dan keamanan akun Anda.
                </p>
            </div>

            <ProfileSection />
        </section>
    );
}