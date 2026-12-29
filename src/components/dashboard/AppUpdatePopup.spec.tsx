// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppUpdatePopup } from "@/components/dashboard/AppUpdatePopup";
import { UserRole } from "@/libs/enums";
import type { ReleaseNoteDTO } from "@/modules/release-notes/domain/types/ReleaseNoteTypes";

const MOCK_NOTE: ReleaseNoteDTO = {
  id: "rn-1",
  version: "2.1.0",
  title: "Pembaruan Aplikasi TakmirDigital",
  highlights: ["Fitur auto-save draf offline", "Manajemen catatan rilis Super Admin"],
  isActive: true,
  publishedAt: "2026-12-29T10:00:00.000Z",
  createdById: "super-1",
  createdAt: "2026-12-29T10:00:00.000Z",
  updatedAt: "2026-12-29T10:00:00.000Z",
};

function mockLatestFetch(data: ReleaseNoteDTO | null, ok = true) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok,
    status: ok ? 200 : 500,
    json: async () => (ok ? { ok: true, data } : { ok: false, message: "Server error" }),
  } as Response);
}

describe("AppUpdatePopup (Database-Driven)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.localStorage.clear();
    window.sessionStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("renders for ADMIN_LTMNU and PENGURUS_MASJID, and skips fetch/render for SUPER_ADMIN", async () => {
    const fetchSpy = mockLatestFetch(MOCK_NOTE);

    const { unmount } = render(<AppUpdatePopup userId="super-1" role={UserRole.SUPER_ADMIN} />);
    await act(async () => {
      await Promise.resolve();
    });
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(
      screen.queryByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeNull();
    unmount();

    const { unmount: unmountAdmin } = render(
      <AppUpdatePopup userId="admin-1" role={UserRole.ADMIN_LTMNU} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText("Versi v2.1.0")).toBeTruthy();
    unmountAdmin();

    render(<AppUpdatePopup userId="pengurus-1" role={UserRole.PENGURUS_MASJID} />);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText("Versi v2.1.0")).toBeTruthy();
  });

  it("silently renders nothing when database is empty or request fails", async () => {
    mockLatestFetch(null, true);
    const { unmount } = render(
      <AppUpdatePopup userId="pengurus-empty" role={UserRole.PENGURUS_MASJID} />,
    );
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      screen.queryByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeNull();
    unmount();

    vi.restoreAllMocks();
    mockLatestFetch(null, false);
    render(<AppUpdatePopup userId="pengurus-err" role={UserRole.PENGURUS_MASJID} />);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      screen.queryByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeNull();
  });

  it("auto-dismisses after 5 seconds and pauses countdown while hovered", async () => {
    mockLatestFetch(MOCK_NOTE);
    render(<AppUpdatePopup userId="pengurus-2" role={UserRole.PENGURUS_MASJID} />);

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    const aside = screen.getByRole("complementary", { name: "Informasi pembaruan aplikasi" });
    fireEvent.mouseEnter(aside);

    act(() => {
      vi.advanceTimersByTime(6000);
    });
    expect(
      screen.getByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeTruthy();

    fireEvent.mouseLeave(aside);

    act(() => {
      vi.advanceTimersByTime(5100);
    });
    expect(
      screen.queryByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeNull();
  });

  it("persists localStorage suppression per version when checkbox is checked", async () => {
    mockLatestFetch(MOCK_NOTE);
    const { unmount } = render(
      <AppUpdatePopup userId="pengurus-3" role={UserRole.PENGURUS_MASJID} />,
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Tutup" }));

    expect(window.localStorage.getItem("takmir_hide_update_info:pengurus-3:2.1.0")).toBe("true");
    unmount();

    window.sessionStorage.clear();
    render(<AppUpdatePopup userId="pengurus-3" role={UserRole.PENGURUS_MASJID} />);
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(
      screen.queryByRole("complementary", { name: "Informasi pembaruan aplikasi" }),
    ).toBeNull();
  });
});
