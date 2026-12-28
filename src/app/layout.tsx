import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { ToastViewport } from "@/shared-ui/components/Toast";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "TakmirDigital: LTMNU Kota Tangerang",
  description:
    "Sistem Informasi dan Manajemen Takmir Masjid Digital Lembaga Takmir Masjid Nahdlatul Ulama (LTMNU) Kota Tangerang.",
};

interface RootLayoutProps {
  readonly children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen bg-[#f4f7f5] text-[#172b24] antialiased"
      >
        {children}
        <ToastViewport />
      </body>
    </html>
  );
}
