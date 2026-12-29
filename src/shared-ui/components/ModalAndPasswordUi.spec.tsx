// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { evaluatePasswordRules } from "@/modules/users/domain/value-objects/PlainPassword";
import { RegisterStep1Account } from "@/sections/auth/molecules/RegisterStep1Account";
import { MobileBottomNav } from "@/shared-ui/components/MobileBottomNav";
import { Modal } from "@/shared-ui/components/Modal";
import TextField from "@/shared-ui/components/TextField";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Password visibility toggle & reactive strength indicator", () => {
  it("toggles password visibility with explicit type=button, pr-12, z-10, and independent state across fields", () => {
    render(
      <div>
        <TextField label="Password Baru" type="password" enablePasswordToggle />
        <TextField label="Konfirmasi Password" type="password" enablePasswordToggle />
      </div>,
    );

    const passwordInput = screen.getByLabelText("Password Baru") as HTMLInputElement;
    const confirmInput = screen.getByLabelText("Konfirmasi Password") as HTMLInputElement;
    const toggles = screen.getAllByRole("button", { name: "Tampilkan password" });

    expect(passwordInput.type).toBe("password");
    expect(confirmInput.type).toBe("password");
    expect(passwordInput.className).toContain("pr-12");
    const firstToggle = toggles[0];
    if (!firstToggle) throw new Error("Expected password toggle button");
    expect(firstToggle.getAttribute("type")).toBe("button");
    expect(firstToggle.className).toContain("z-10");

    fireEvent.click(firstToggle);
    expect(passwordInput.type).toBe("text");
    expect(confirmInput.type).toBe("password");

    fireEvent.click(screen.getByRole("button", { name: "Sembunyikan password" }));
    expect(passwordInput.type).toBe("password");
  });

  it("updates password on both change and input events with autoComplete=new-password", () => {
    const onPasswordChange = vi.fn();
    render(
      <RegisterStep1Account
        managerName=""
        email=""
        phone=""
        username=""
        password=""
        passwordRules={evaluatePasswordRules("")}
        fieldErrors={{}}
        onManagerNameChange={vi.fn()}
        onEmailChange={vi.fn()}
        onPhoneChange={vi.fn()}
        onUsernameChange={vi.fn()}
        onPasswordChange={onPasswordChange}
        onNextStep={vi.fn()}
      />,
    );

    const passwordInput = screen.getByLabelText("Password") as HTMLInputElement;
    expect(passwordInput.getAttribute("autocomplete")).toBe("new-password");

    fireEvent.input(passwordInput, { target: { value: "Abc123!" } });
    expect(onPasswordChange).toHaveBeenCalledWith("Abc123!");

    fireEvent.change(passwordInput, { target: { value: "Abc123!@" } });
    expect(onPasswordChange).toHaveBeenCalledWith("Abc123!@");
  });
});

describe("Modal portal & z-index layering above MobileBottomNav", () => {
  it("renders Modal into document.body with z-50 backdrop, z-[60] dialog, and mobile scroll/safe-area classes", () => {
    const { container } = render(
      <div id="app-main-container" className="overflow-y-auto">
        <Modal open onClose={vi.fn()} onSubmit={vi.fn()} title="Test Modal">
          <p>Konten Modal</p>
        </Modal>
      </div>,
    );

    const mainContainer = container.querySelector("#app-main-container");
    expect(mainContainer?.querySelector('[role="dialog"]')).toBeNull();

    const dialog = document.body.querySelector('[role="dialog"]');
    const backdrop = dialog?.parentElement;
    expect(dialog).toBeTruthy();
    expect(backdrop?.className).toContain("z-50");
    expect(dialog?.className).toContain("z-[60]");
    expect(dialog?.className).toContain("max-h-[85dvh]");
    expect(dialog?.className).toContain("overflow-y-auto");
    expect(dialog?.className).toContain("pb-[calc(1.5rem+env(safe-area-inset-bottom))]");
  });

  it("renders MobileBottomNav with z-40 so it stays below Modal overlay and dialog", () => {
    render(
      <MobileBottomNav
        items={[{ id: "home", label: "Beranda", icon: Home, active: true }]}
        onSelect={vi.fn()}
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Navigasi Utama Mobile" });
    expect(nav.className).toContain("z-40");
    expect(nav.className).not.toContain("z-50");
  });
});
