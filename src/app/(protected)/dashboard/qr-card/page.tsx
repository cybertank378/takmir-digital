import Link from "next/link";
import { redirect } from "next/navigation";
import { PublicationStatus, UserRole, VerificationStatus } from "@/libs/enums";
import { GetMosqueProfileUseCase } from "@/modules/mosques/application/usecases/GetMosqueProfileUseCase";
import { PrismaMosqueRepository } from "@/modules/mosques/infrastructure/repo/PrismaMosqueRepository";
import { MosqueQrCardView } from "@/sections/mosques/organisms/MosqueQrCardView";
import { getAuthenticatedActor } from "@/security/AuthContext";

interface QrCardPageProps {
  searchParams: Promise<{ readonly mosqueId?: string }>;
}

export default async function DashboardQrCardPage({ searchParams }: QrCardPageProps) {
  const actor = await getAuthenticatedActor();
  if (!actor) {
    redirect("/login");
  }

  const params = await searchParams;
  const targetMosqueId = params.mosqueId ?? actor.mosqueId;

  if (!targetMosqueId) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        Data masjid tidak ditemukan untuk akun ini.
      </div>
    );
  }

  const result = await new GetMosqueProfileUseCase(new PrismaMosqueRepository()).execute(
    actor,
    targetMosqueId,
  );

  if (!result.ok) {
    return (
      <div className="rounded-xl border border-[#fecaca] bg-[#fef2f2] p-6 text-sm text-[#b91c1c]">
        {result.error.message}
      </div>
    );
  }

  const backHref =
    actor.role === UserRole.PENGURUS_MASJID
      ? "/dashboard/facilities"
      : `/dashboard/mosques/${targetMosqueId}`;

  const isEligibleForQr =
    result.value.verificationStatus === VerificationStatus.TERVERIFIKASI &&
    result.value.publicationStatus === PublicationStatus.DISETUJUI;

  if (!isEligibleForQr) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-[#fde68a] bg-[#fffbeb] p-6 text-sm text-[#92400e]">
        <h1 className="font-display text-lg font-bold text-[#78350f]">
          Kartu QR &amp; Sticker Registrasi Belum Diterbitkan
        </h1>
        <p className="mt-2 leading-relaxed">
          Sesuai alur TakmirDigital, Kartu QR Code dan Sticker Registrasi hanya diterbitkan otomatis
          setelah data masjid berstatus <strong>TERVERIFIKASI</strong> dan izin publikasi mendapat
          persetujuan final Super Admin (<strong>DISETUJUI</strong>).
        </p>
        <p className="mt-2 text-xs">
          Status saat ini: Verifikasi <strong>{result.value.verificationStatus}</strong> · Publikasi{" "}
          <strong>{result.value.publicationStatus}</strong>
        </p>
        <Link
          href={backHref}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-[#064d36] px-4 py-2 text-xs font-semibold text-white hover:bg-[#16734f]"
        >
          Kembali
        </Link>
      </div>
    );
  }

  return <MosqueQrCardView mosque={result.value} backHref={backHref} />;
}
