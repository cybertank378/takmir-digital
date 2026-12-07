import type { TakmirDTO, TakmirNuAmanahDTO } from "@/modules/takmirs/domain/types/TakmirTypes";
import {
  TakmirManagerView,
  type TakmirReferenceLists,
} from "@/sections/takmirs/organisms/TakmirManagerView";

export type { TakmirReferenceLists };

interface TakmirsSectionProps {
  readonly mosqueId: string;
  readonly mosqueName: string;
  readonly ltmnuCode: string;
  readonly initialTakmirs: readonly TakmirDTO[];
  readonly initialAmanahs: readonly TakmirNuAmanahDTO[];
  readonly references: TakmirReferenceLists;
}

export function TakmirsSection({
  mosqueId,
  mosqueName,
  ltmnuCode,
  initialTakmirs,
  initialAmanahs,
  references,
}: TakmirsSectionProps) {
  return (
    <TakmirManagerView
      mosqueId={mosqueId}
      mosqueName={mosqueName}
      ltmnuCode={ltmnuCode}
      initialTakmirs={initialTakmirs}
      initialAmanahs={initialAmanahs}
      references={references}
    />
  );
}
