import type { Metadata } from "next";
import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";

export const metadata: Metadata = {
  title: "404 - Halaman Tidak Ditemukan | TakmirDigital",
  description:
    "Halaman yang Anda cari tidak ditemukan pada portal TakmirDigital LTMNU Kota Tangerang.",
};

export default function NotFoundPage() {
  return <ErrorPageSection code="404" />;
}
