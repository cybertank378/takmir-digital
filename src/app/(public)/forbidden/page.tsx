import type { Metadata } from "next";
import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";

export const metadata: Metadata = {
  title: "403 - Akses Dibatasi | TakmirDigital",
  description: "Anda tidak memiliki wewenang untuk membuka halaman ini.",
};

export default function ForbiddenPage() {
  return <ErrorPageSection code="403" />;
}
