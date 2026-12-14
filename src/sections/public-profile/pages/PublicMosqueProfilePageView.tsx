import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import { PublicProfileView } from "@/sections/public-profile/organisms/PublicProfileView";

interface PublicMosqueProfilePageViewProps {
    readonly ltmnuCode: string;
    readonly initialProfile?: PublicMosqueProfileResponseDTO | null;
}

export function PublicMosqueProfilePageView({
    ltmnuCode,
    initialProfile = null,
}: PublicMosqueProfilePageViewProps) {
    return (
        <PublicProfileView
            ltmnuCode={ltmnuCode}
            initialProfile={initialProfile}
        />
    );
}