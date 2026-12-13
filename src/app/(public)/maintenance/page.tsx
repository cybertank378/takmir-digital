import type { Metadata } from "next";
import { ErrorPageSection } from "@/sections/errors/pages/ErrorPageSection";

export const metadata: Metadata = {
  title: "503 - Pemeliharaan Sistem | TakmirDigital",
  description: "Sistem TakmirDigital sedang dalam pemeliharaan berkala.",
};

export default function MaintenancePage() {
  return <ErrorPageSection code="503" />;
}
