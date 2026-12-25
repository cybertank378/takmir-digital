"use client";

import { MapPin, Search } from "lucide-react";
import { Button } from "@/shared-ui/components/Button";

interface PortalBannerSectionProps {
    readonly visibleOnMobile: boolean;
    readonly onScrollToSection: (hash: string) => void;
}

export function PortalBannerSection({
    visibleOnMobile,
    onScrollToSection,
}: PortalBannerSectionProps) {
    return (
        <section
            id="beranda"
            className={`rounded-2xl border border-[#e2e8f0] bg-gradient-to-br from-[#064d36] via-[#16734f] to-[#0b8c87] p-5 text-white shadow-sm sm:p-10 ${visibleOnMobile ? "block" : "hidden md:block"
                }`}
        >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 backdrop-blur-xs">
                <span className="text-xs font-medium text-white">
                    TakmirDigital • LTMNU Kota Tangerang
                </span>
            </div>

            <h1 className="mt-3 max-w-3xl font-display text-2xl font-bold tracking-tight sm:text-4xl">
                Portal Data Masjid &amp; Musholla ASWAJA Di Kota Tangerang
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#eaf5ef] sm:text-base">
                Direktori resmi, peta sebaran geospasial, dan rekapitulasi pendataan masjid
                dan musholla berhaluan/berkarakter ahlussunnah wal jamaah (ASWAJA) yang
                terverifikasi oleh Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota
                Tangerang.
            </p>
            <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3">
                <Button
                    type="button"
                    variant="secondary"
                    onClick={() => onScrollToSection("#direktori")}
                    leftIcon={<Search className="h-4 w-4" strokeWidth={1.75} />}
                    className="min-h-11 w-full justify-center bg-white px-4 py-2 text-sm font-semibold text-[#064d36] hover:bg-[#eaf5ef] sm:w-auto"
                >
                    Jelajahi Direktori
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => onScrollToSection("#peta-sebaran")}
                    leftIcon={<MapPin className="h-4 w-4" strokeWidth={1.75} />}
                    className="min-h-11 w-full justify-center border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/20 sm:w-auto"
                >
                    Lihat Peta Sebaran
                </Button>
            </div>
        </section>
    );
}