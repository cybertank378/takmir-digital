import type { ReactNode } from "react";
import { AuthHeroCard } from "@/sections/auth/atoms/AuthHeroCard";
import { AuthHeroView, type AuthTabKey } from "@/sections/auth/molecules/AuthHeroView";

export type { AuthTabKey };

interface AuthShellCardProps {
  readonly activeTab: AuthTabKey;
  readonly title: string;
  readonly subtitle: string;
  readonly children: ReactNode;
}

export function AuthShellCard({ activeTab, title, subtitle, children }: AuthShellCardProps) {
  const isWideForm = activeTab === "register";

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-12">
      <div className="lg:col-span-5">
        <AuthHeroCard title="TakmirDigital" subtitle="LTMNU Kota Tangerang" />
      </div>

      <main className="flex items-center justify-center px-4 py-8 sm:px-8 lg:col-span-7 lg:py-12">
        <div className={`animate-auth-in w-full ${isWideForm ? "max-w-2xl" : "max-w-lg"}`}>
          <AuthHeroView activeTab={activeTab} />

          <section className="rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-sm sm:p-8">
            <header className="mb-6">
              <h1 className="font-display text-xl font-bold tracking-tight text-[#172b24] sm:text-2xl">
                {title}
              </h1>
              <p className="mt-1.5 text-sm leading-relaxed text-[#64748b]">{subtitle}</p>
            </header>
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
