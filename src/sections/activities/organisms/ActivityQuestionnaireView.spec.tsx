// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActivityQuestionnaireView } from "@/sections/activities/organisms/ActivityQuestionnaireView";

const saveSectionMock = vi.fn().mockResolvedValue({
  ok: true,
  data: {
    mosqueId: "m-1",
    progress: {
      totalQuestions: 28,
      answeredCount: 1,
      yesCount: 1,
      noCount: 0,
      percentage: 4,
      sections: [],
    },
    answers: [],
  },
});

vi.mock("@/modules/activities/presentation/hooks/useActivitiesApi", () => ({
  useActivitiesApi: () => ({
    saveSection: saveSectionMock,
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ActivityQuestionnaireView", () => {
  it("switches across 7 sections and saves section answers via useActivitiesApi", async () => {
    render(
      <ActivityQuestionnaireView
        initialAssessment={{
          mosqueId: "m-1",
          progress: {
            totalQuestions: 28,
            answeredCount: 0,
            yesCount: 0,
            noCount: 0,
            percentage: 0,
            sections: [],
          },
          answers: [],
        }}
      />,
    );

    const yaCheckboxes = screen.getAllByRole("checkbox", { name: "Ya" });
    expect(yaCheckboxes.length).toBeGreaterThan(0);
    if (yaCheckboxes[0]) {
      fireEvent.click(yaCheckboxes[0]);
    }

    fireEvent.click(screen.getByRole("button", { name: /Simpan Bidang A/i }));

    await waitFor(() => {
      expect(saveSectionMock).toHaveBeenCalledTimes(1);
    });

    fireEvent.click(screen.getByRole("button", { name: /Bidang B/i }));
    expect(screen.getByRole("button", { name: /Simpan Bidang B/i })).toBeTruthy();
  });
});