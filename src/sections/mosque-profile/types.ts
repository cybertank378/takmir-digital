export interface DistrictOption {
    readonly code: string;
    readonly name: string;
    readonly subDistricts: readonly {
        readonly code: string;
        readonly name: string;
    }[];
}

export interface ReferenceGroups {
    readonly keNuanIdentity: readonly string[];
    readonly strukturNu: readonly string[];
    readonly amaliahAswaja: readonly string[];
    readonly tradisiKegiatan: readonly string[];
    readonly fiqhMadzhab: readonly string[];
    readonly aqidahGuideline: readonly string[];
    readonly tasawufReference: readonly string[];
    readonly typology: readonly string[];
    readonly karakteristikLingkungan: readonly string[];
    readonly fungsiUtama: readonly string[];
    readonly landStatus: readonly string[];
    readonly buildingStatus: readonly string[];
}

export type WizardStep = 1 | 2 | 3 | 4 | 5;

export function toggleArrayItem(list: readonly string[], item: string): string[] {
    return list.includes(item) ? list.filter((x) => x !== item) : [...list, item];
}