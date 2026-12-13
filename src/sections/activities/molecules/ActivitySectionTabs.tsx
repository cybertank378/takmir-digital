"use client";

import { CheckCircle2 } from "lucide-react";
import { useMemo } from "react";
import { ACTIVITY_SECTIONS } from "@/modules/activities/domain/constants/activityCatalog";
import type { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type { ActivitySectionCode } from "@/modules/activities/domain/types/ActivityTypes";
import Tabs, { type TabItem } from "@/shared-ui/components/Tabs";

type SectionProgressItem = ReturnType<typeof calculateActivityProgress>["sections"][number];

interface ActivitySectionTabsProps {
  readonly activeSection: ActivitySectionCode;
  readonly sectionsProgress: readonly SectionProgressItem[];
  readonly onSelectSection: (sectionCode: ActivitySectionCode) => void;
}

export function ActivitySectionTabs({
  activeSection,
  sectionsProgress,
  onSelectSection,
}: ActivitySectionTabsProps) {
  const tabItems: readonly TabItem<ActivitySectionCode>[] = useMemo(
    () =>
      ACTIVITY_SECTIONS.map((section) => {
        const secProg = sectionsProgress.find((s) => s.sectionCode === section.code);
        return {
          value: section.code,
          icon: secProg?.isComplete ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#16734f]" aria-hidden="true" />
          ) : undefined,
          label: (
            <span className="inline-flex flex-wrap items-center justify-center gap-x-1 gap-y-0.5">
              <span>Bidang {section.code}</span>
              <span className="tabular-nums opacity-85">
                ({secProg?.answeredCount ?? 0}/{secProg?.totalCount ?? 0})
              </span>
            </span>
          ),
        };
      }),
    [sectionsProgress],
  );

  return (
    <Tabs
      items={tabItems}
      value={activeSection}
      onChange={onSelectSection}
      variant="soft"
      ariaLabel="Tab 7 Bidang Kegiatan"
    />
  );
}
