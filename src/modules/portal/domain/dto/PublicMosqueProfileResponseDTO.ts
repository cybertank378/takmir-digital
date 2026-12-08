export interface PublicMosqueProfileResponseDTO {
    readonly identity: {
        readonly id: string;
        readonly ltmnuCode: string;
        readonly name: string;
        readonly popularName: string | null;
        readonly type: string;
        readonly typology: string;
        readonly foundedYear: number | null;
        readonly simasRegistered: boolean;
        readonly simasNumber: string | null;
        readonly shortDescription: string | null;
        readonly mainPhotoUrl: string | null;
        readonly logoUrl: string | null;
        readonly publicProfileUrl: string;
        readonly completionPercentage: number;
        readonly verifiedAt: string | null;
        readonly publishedAt: string | null;
    };
    readonly location: {
        readonly districtCode: string;
        readonly districtName: string;
        readonly subDistrictCode: string;
        readonly subDistrictName: string;
        readonly fullAddress: string;
        readonly postalCode: string | null;
        readonly googleMapsUrl: string | null;
        readonly coordinates: {
            readonly latitude: number;
            readonly longitude: number;
        } | null;
    };
    readonly specifications: {
        readonly founders: string | null;
        readonly history: string | null;
        readonly landStatus: string | null;
        readonly landAreaSqm: number | null;
        readonly buildingStatus: string | null;
        readonly capacity: number | null;
    };
    readonly keNuan: {
        readonly identity: string | null;
        readonly fiqhMadzhab: string | null;
        readonly aqidahGuideline: string | null;
        readonly tasawufReference: string | null;
    };
    readonly contact: {
        readonly phone: string | null;
        readonly email: string | null;
        readonly socialMediaAccounts: readonly {
            readonly id: string;
            readonly platform: string;
            readonly handleOrUrl: string;
        }[];
    };
    readonly facilities: readonly {
        readonly id: string;
        readonly category: string;
        readonly name: string;
        readonly unit: string;
        readonly qty: number;
        readonly condition: string | null;
    }[];
    readonly takmirs: readonly {
        readonly id: string;
        readonly fullName: string;
        readonly primaryRole: string;
        readonly bidang: readonly string[];
        readonly servicePeriod: string | null;
    }[];
    readonly activities: readonly {
        readonly sectionCode: string;
        readonly sectionLabel: string;
        readonly questionCode: string;
        readonly questionLabel: string;
        readonly notes: string | null;
    }[];
}