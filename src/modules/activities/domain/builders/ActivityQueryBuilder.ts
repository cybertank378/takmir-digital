import type { ActivitySectionCode } from "@/modules/activities/domain/types/ActivityTypes";

export interface ActivityQueryFilter {
  readonly mosqueId: string;
  readonly sectionCode?: ActivitySectionCode;
}

export function buildActivityQuery(
  mosqueId: string,
  sectionCode?: ActivitySectionCode,
): ActivityQueryFilter {
  return {
    mosqueId: mosqueId.trim(),
    sectionCode,
  };
}
