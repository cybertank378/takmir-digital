"use client";

import { CheckCircle2 } from "lucide-react";
import { ACTIVITY_SECTIONS } from "@/modules/activities/domain/constants/activityCatalog";
import type { calculateActivityProgress } from "@/modules/activities/domain/services/activityProgressCalculator";
import type { ActivitySectionCode } from "@/modules/activities/domain/types/ActivityTypes";
import Button from "@/shared-ui/components/Button";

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
    return (
        <nav aria-label="Tab 7 Bidang Kegiatan" className="flex gap-2 overflow-x-auto pb-1">
            {ACTIVITY_SECTIONS.map((section) => {
                const secProg = sectionsProgress.find((s) => s.sectionCode === section.code);
                const isActive = section.code === activeSection;
                return (
                    <Button
                        key={section.code}
                        type="button"
                        size="sm"
                        variant={isActive ? "filled" : "outline"}
                        color={isActive ? "primary" : "secondary"}
                        onClick={() => onSelectSection(section.code)}
                        leftIcon={secProg?.isComplete ? CheckCircle2 : undefined}
                        className="shrink-0"
                    >
                        <span>Bidang {section.code}</span>
                        <span className="tabular-nums opacity-85">
                            ({secProg?.answeredCount ?? 0}/{secProg?.totalCount ?? 0})
                        </span>
                    </Button>
                );
            })}
        </nav>
    );
}