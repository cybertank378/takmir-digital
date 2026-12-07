import type { MosqueProfileDTO } from "@/modules/mosques/domain/types/MosqueTypes";
import {
  MosqueProfileWizard,
  type ReferenceGroups,
} from "@/sections/mosque-profile/organisms/MosqueProfileWizard";

export type { ReferenceGroups };

interface DistrictOption {
  readonly code: string;
  readonly name: string;
  readonly subDistricts: readonly {
    readonly code: string;
    readonly name: string;
  }[];
}

interface MosqueProfileSectionProps {
  readonly initialProfile: MosqueProfileDTO;
  readonly districts: readonly DistrictOption[];
  readonly references: ReferenceGroups;
}

export function MosqueProfileSection({
  initialProfile,
  districts,
  references,
}: MosqueProfileSectionProps) {
  return (
    <MosqueProfileWizard
      initialProfile={initialProfile}
      districts={districts}
      references={references}
    />
  );
}
