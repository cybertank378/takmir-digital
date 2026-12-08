import {
    resolveActivityQuestionLabel,
    resolveActivitySectionLabel,
} from "@/modules/portal/domain/constants/ActivityIndicatorCatalog";
import type { PublicMosqueProfileResponseDTO } from "@/modules/portal/domain/dto/PublicMosqueProfileResponseDTO";
import type { PublicMosqueRawRecord } from "@/modules/portal/domain/types/PublicMosqueProfileTypes";

export function mapPublicMosqueProfileToDTO(
    raw: PublicMosqueRawRecord,
    baseUrl: string,
): PublicMosqueProfileResponseDTO {
    const cleanBaseUrl = baseUrl.replace(/\/+$/, "");
    const publicProfileUrl = `${cleanBaseUrl}/profil/${encodeURIComponent(raw.ltmnuCode)}`;

    const mainPhotoDoc = raw.documents.find(
        (doc) => doc.category === "FOTO_UTAMA",
    );
    const logoDoc = raw.documents.find((doc) => doc.category === "LOGO_MASJID");

    return {
        identity: {
            id: raw.id,
            ltmnuCode: raw.ltmnuCode,
            name: raw.name,
            popularName: raw.popularName,
            type: raw.type,
            typology: raw.typology ?? raw.type,
            foundedYear: raw.foundedYear,
            simasRegistered: raw.simasRegistered,
            simasNumber: raw.simasNumber,
            shortDescription: raw.shortDescription,
            mainPhotoUrl: mainPhotoDoc
                ? `/api/public/documents/${mainPhotoDoc.id}`
                : null,
            logoUrl: logoDoc ? `/api/public/documents/${logoDoc.id}` : null,
            publicProfileUrl,
            completionPercentage: raw.completionPercentage,
            verifiedAt: raw.verifiedAt ? raw.verifiedAt.toISOString() : null,
            publishedAt: raw.publishedAt ? raw.publishedAt.toISOString() : null,
        },
        location: {
            districtCode: raw.districtCode,
            districtName: raw.districtName,
            subDistrictCode: raw.subDistrictCode,
            subDistrictName: raw.subDistrictName,
            fullAddress: raw.fullAddress,
            postalCode: raw.postalCode,
            googleMapsUrl: raw.googleMapsUrl,
            coordinates:
                raw.latitude !== null && raw.longitude !== null
                    ? {
                        latitude: Number(raw.latitude),
                        longitude: Number(raw.longitude),
                    }
                    : null,
        },
        specifications: {
            founders: raw.founders,
            history: raw.history,
            landStatus: raw.landStatus,
            landAreaSqm: raw.landAreaSqm !== null ? Number(raw.landAreaSqm) : null,
            buildingStatus: raw.buildingStatus,
            capacity: raw.capacity,
        },
        keNuan: {
            identity: raw.keNuanIdentity,
            fiqhMadzhab: raw.fiqhMadzhab,
            aqidahGuideline: raw.aqidahGuideline,
            tasawufReference: raw.tasawufReference,
        },
        contact: {
            phone: raw.phone,
            email: raw.email,
            socialMediaAccounts: raw.socialMediaAccounts,
        },
        facilities: raw.facilities,
        takmirs: raw.takmirs,
        activities: raw.activities.map((act) => ({
            sectionCode: act.sectionCode,
            sectionLabel: resolveActivitySectionLabel(act.sectionCode),
            questionCode: act.questionCode,
            questionLabel: resolveActivityQuestionLabel(act.questionCode),
            notes: act.notes,
        })),
    };
}