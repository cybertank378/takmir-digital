import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GetPublicMosqueProfileUseCase } from "@/modules/portal/application/usecases/GetPublicMosqueProfileUseCase";
import { PrismaPublicMosqueProfileRepository } from "@/modules/portal/infrastructure/repo/PrismaPublicMosqueProfileRepository";
import { PublicMosqueProfilePageView } from "@/sections/public-profile/pages/PublicMosqueProfilePageView";

interface PublicProfilePageProps {
    readonly params: Promise<{ readonly code: string }>;
}

function getBaseUrl(): string {
    return process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
}

async function fetchPublicProfile(ltmnuCode: string) {
    const repository = new PrismaPublicMosqueProfileRepository();
    const useCase = new GetPublicMosqueProfileUseCase(repository);
    return useCase.execute({
        ltmnuCode,
        baseUrl: getBaseUrl(),
    });
}

export async function generateMetadata({
    params,
}: PublicProfilePageProps): Promise<Metadata> {
    const { code } = await params;
    const decodedCode = decodeURIComponent(code);
    const result = await fetchPublicProfile(decodedCode);

    if (!result.ok) {
        return {
            title: "Profil Masjid Tidak Ditemukan | Takmir Digital",
        };
    }

    const { identity, location } = result.value;
    return {
        title: `${identity.name} (${identity.ltmnuCode}) | Takmir Digital LTMNU`,
        description:
            identity.shortDescription ??
            `Profil resmi ${identity.name} di Kel. ${location.subDistrictName}, Kec. ${location.districtName}.`,
    };
}

export default async function PublicMosqueProfilePage({
    params,
}: PublicProfilePageProps) {
    const { code } = await params;
    const decodedCode = decodeURIComponent(code);
    const result = await fetchPublicProfile(decodedCode);

    if (!result.ok) {
        notFound();
    }

    return (
        <PublicMosqueProfilePageView
            ltmnuCode={decodedCode}
            initialProfile={result.value}
        />
    );
}