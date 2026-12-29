// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type WizardStepItem, WizardStepper } from "@/shared-ui/components/WizardStepper";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const STEPS: readonly WizardStepItem[] = [
  { step: 1, title: "Akun Pengurus", subtitle: "Identitas & kredensial" },
  { step: 2, title: "Data Masjid & Lokasi", subtitle: "Profil & alamat wilayah" },
];

describe("WizardStepper", () => {
  it("marks active step with aria-current=step and completed step with check icon", () => {
    render(<WizardStepper steps={STEPS} currentStep={2} ariaLabel="Tahapan Pendaftaran" />);

    const step1Button = screen.getByRole("button", { name: /Akun Pengurus/i });
    const step2Button = screen.getByRole("button", { name: /Data Masjid & Lokasi/i });

    expect(step1Button.getAttribute("aria-current")).toBeNull();
    expect(step1Button.querySelector("svg")).toBeTruthy();
    expect(step2Button.getAttribute("aria-current")).toBe("step");
  });

  it("invokes onStepSelect with target step number when clicked", () => {
    const onStepSelect = vi.fn();
    render(
      <WizardStepper
        steps={STEPS}
        currentStep={1}
        ariaLabel="Tahapan Pendaftaran"
        onStepSelect={onStepSelect}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Data Masjid & Lokasi/i }));
    expect(onStepSelect).toHaveBeenCalledWith(2);
  });
});
