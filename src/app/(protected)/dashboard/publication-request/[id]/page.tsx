import { redirect } from "next/navigation";

interface PublicationRequestDetailPageProps {
    readonly params: Promise<{ readonly id: string }>;
}

export default async function PublicationRequestDetailPage({
    params,
}: PublicationRequestDetailPageProps) {
    const { id } = await params;

    if (!id || !id.trim()) {
        redirect("/dashboard/publications");
    }

    return (
        <section className="space-y-4 rounded-2xl border border-[#e2e8f0] bg-white p-6 shadow-xs">
            <header>
                <p className="text-[11px] font-bold tracking-wider text-[#16734f] uppercase">
                    TakmirDigital · Publikasi Masjid
                </p>
                <h1 className="mt-1 text-xl font-bold text-[#172b24]">Detail Permohonan Publikasi</h1>
            </header>
            <p className="text-sm text-[#64748b]">
                ID Permohonan: <span className="font-mono font-semibold text-[#172b24]">{id}</span>
            </p>
        </section>
    );
}