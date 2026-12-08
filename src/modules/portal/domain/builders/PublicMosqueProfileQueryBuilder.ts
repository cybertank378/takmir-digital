import { PublicationStatus, VerificationStatus } from "@/libs/enums";
import { buildPublicMosqueProfileQuery } from "@/modules/portal/domain/builders/PortalQueryBuilder";

export interface PublicMosqueProfileCriteria {
    readonly ltmnuCode: string;
    readonly verificationStatus: VerificationStatus;
    readonly publicationStatus: PublicationStatus;
}

export function buildPublicMosqueProfileCriteria(
    ltmnuCode: string,
): PublicMosqueProfileCriteria {
    return {
        ltmnuCode: buildPublicMosqueProfileQuery(ltmnuCode),
        verificationStatus: VerificationStatus.TERVERIFIKASI,
        publicationStatus: PublicationStatus.DISETUJUI,
    };
}