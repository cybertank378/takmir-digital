// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Toast } from "@/shared-ui/components/Toast";

afterEach(() => {
  cleanup();
});

describe("Toast", () => {
  it("returns null when message is null", () => {
    const { container } = render(<Toast message={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders status role for success and alert role for error", () => {
    const { rerender } = render(<Toast message="Data berhasil disimpan." variant="success" />);
    const statusEl = screen.getByRole("status");
    expect(statusEl.textContent).toContain("Data berhasil disimpan.");

    rerender(<Toast message="Terjadi kesalahan." variant="error" />);
    const alertEl = screen.getByRole("alert");
    expect(alertEl.textContent).toContain("Terjadi kesalahan.");
  });

  it("calls onClose when dismiss button is clicked", () => {
    const onClose = vi.fn();
    render(<Toast message="Notifikasi uji" onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Tutup notifikasi" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
