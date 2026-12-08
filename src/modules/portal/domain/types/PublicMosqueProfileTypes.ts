import type { DocumentCategory, WorshipPlaceType } from "@/libs/enums";

export interface PublicMosqueFacilityItem {
    readonly id: string;
    readonly category: string;
    readonly name: string;
    readonly unit: string;
    readonly qty: number;
    readonly condition: string | null;
}

export interface PublicMosqueTakmirItem {
    readonly id: string;
    readonly fullName: string;
    readonly primaryRole: string;
    readonly bidang: readonly string[];
    readonly servicePeriod: string | null;
}

export interface PublicMosqueActivityItem {
    readonly sectionCode: string;
    readonly questionCode: string;
    readonly answer: boolean;
    readonly notes: string | null;
}

export interface PublicMosqueDocumentItem {
    readonly id: string;
    readonly category: DocumentCategory;
    readonly fileName: string;
    readonly mimeType: string;
}

export interface PublicMosqueSocialMediaItem {
    readonly id: string;
    readonly platform: string;
    readonly handleOrUrl: string;
}

export interface PublicMosqueRawRecord {
    readonly id: string;
    readonly ltmnuCode: string;
    readonly name: string;
    readonly popularName: string | null;
    readonly type: WorshipPlaceType;
    readonly foundedYear: number | null;
    readonly simasRegistered: boolean;
    readonly simasNumber: string | null;
    readonly shortDescription: string | null;
    readonly districtCode: string;
    readonly districtName: string;
    readonly subDistrictCode: string;
    readonly subDistrictName: string;
    readonly fullAddress: string;
    readonly postalCode: string | null;
    readonly googleMapsUrl: string | null;
    readonly latitude: number | null;
    readonly longitude: number | null;
    readonly phone: string | null;
    readonly email: string | null;
    readonly founders: string | null;
    readonly history: string | null;
    readonly landStatus: string | null;
    readonly landAreaSqm: number | null;
    readonly buildingStatus: string | null;
    readonly keNuanIdentity: string | null;
    readonly fiqhMadzhab: string | null;
    readonly aqidahGuideline: string | null;
    readonly tasawufReference: string | null;
    readonly typology: string | null;
    readonly capacity: number | null;
    readonly completionPercentage: number;
    readonly verifiedAt: Date | null;
    readonly publishedAt: Date | null;
    readonly documents: readonly PublicMosqueDocumentItem[];
    readonly socialMediaAccounts: readonly PublicMosqueSocialMediaItem[];
    readonly facilities: readonly PublicMosqueFacilityItem[];
    readonly takmirs: readonly PublicMosqueTakmirItem[];
    readonly activities: readonly PublicMosqueActivityItem[];
}