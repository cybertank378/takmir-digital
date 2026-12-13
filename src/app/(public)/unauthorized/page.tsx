import type { Metadata } from "next";
import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";

export const metadata: Metadata = {
  title: "401 - Sesi Diperlukan | TakmirDigital",
  description: "Silakan masuk ke akun TakmirDigital Anda untuk melanjutkan.",
};

export default function UnauthorizedPage() {
  return <ErrorPageSection code="401" />;
}
