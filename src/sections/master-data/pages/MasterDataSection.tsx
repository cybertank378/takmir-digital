import { MasterDataWorkspace } from "@/sections/master-data/organisms/MasterDataWorkspace";

interface MasterDataSectionProps {
  readonly canModify?: boolean;
}

export function MasterDataSection({ canModify = false }: MasterDataSectionProps) {
  return <MasterDataWorkspace canModify={canModify} />;
}
