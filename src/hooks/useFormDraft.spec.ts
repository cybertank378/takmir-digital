// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useFormDraft } from "@/hooks/useFormDraft";
import type { DraftRecord } from "@/libs/draftStorage";

const mockStore = new Map<string, DraftRecord<unknown>>();

vi.mock("@/libs/draftStorage", async () => {
  const actual = await vi.importActual<typeof import("@/libs/draftStorage")>("@/libs/draftStorage");
  return {
    ...actual,
    getDraft: vi.fn(async <T>(key: string) => {
      return (mockStore.get(key) as DraftRecord<T> | undefined) ?? null;
    }),
    setDraft: vi.fn(async <T>(key: string, values: T, version = 1) => {
      const record: DraftRecord<T> = {
        values: actual.sanitizeDraftValue(values),
        updatedAt: Date.now(),
        version,
      };
      mockStore.set(key, record);
      return record;
    }),
    deleteDraft: vi.fn(async (key: string) => {
      mockStore.delete(key);
    }),
  };
});

describe("useFormDraft", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    mockStore.clear();
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("auto-saves dirty form values after 600ms debounce and clears on clearDraft", async () => {
    const initial = { name: "Awal" };
    const { result, rerender } = renderHook(
      ({ values }) =>
        useFormDraft({
          formKey: "test-form",
          userId: "u-1",
          mosqueId: "m-1",
          values,
          initialValues: initial,
          onRestore: vi.fn(),
        }),
      { initialProps: { values: initial } },
    );

    await act(async () => {
      await Promise.resolve();
    });

    rerender({ values: { name: "Diubah" } });
    expect(mockStore.has("draft:u-1:m-1:test-form")).toBe(false);

    await act(async () => {
      vi.advanceTimersByTime(600);
      await Promise.resolve();
    });

    expect(mockStore.get("draft:u-1:m-1:test-form")?.values).toEqual({ name: "Diubah" });
    expect(result.current.status).toBe("saved");

    await act(async () => {
      await result.current.clearDraft();
    });

    expect(mockStore.has("draft:u-1:m-1:test-form")).toBe(false);
    expect(result.current.status).toBe("idle");
  });

  it("flushes dirty draft immediately when visibilitychange becomes hidden", async () => {
    const initial = { name: "" };
    const { rerender } = renderHook(
      ({ values }) =>
        useFormDraft({
          formKey: "flush-form",
          userId: "u-1",
          mosqueId: null,
          values,
          initialValues: initial,
          onRestore: vi.fn(),
        }),
      { initialProps: { values: initial } },
    );

    await act(async () => {
      await Promise.resolve();
    });

    rerender({ values: { name: "Ketikan terakhir" } });
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });

    await act(async () => {
      document.dispatchEvent(new Event("visibilitychange"));
      await Promise.resolve();
    });

    expect(mockStore.get("draft:u-1:none:flush-form")?.values).toEqual({
      name: "Ketikan terakhir",
    });
  });

  it("auto-restores draft when serverLoadFailed is true, or exposes pendingDraft when online", async () => {
    mockStore.set("draft:u-1:m-1:offline-form", {
      values: { name: "Draf Offline" },
      updatedAt: Date.now(),
      version: 1,
    });

    const onRestoreOffline = vi.fn();
    const { result: offlineResult } = renderHook(() =>
      useFormDraft({
        formKey: "offline-form",
        userId: "u-1",
        mosqueId: "m-1",
        values: { name: "" },
        initialValues: { name: "" },
        serverLoadFailed: true,
        onRestore: onRestoreOffline,
      }),
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(onRestoreOffline).toHaveBeenCalledWith({ name: "Draf Offline" });
    expect(offlineResult.current.status).toBe("offline-restored");

    const onRestoreOnline = vi.fn();
    const { result: onlineResult } = renderHook(() =>
      useFormDraft({
        formKey: "offline-form",
        userId: "u-1",
        mosqueId: "m-1",
        values: { name: "" },
        initialValues: { name: "" },
        serverLoadFailed: false,
        onRestore: onRestoreOnline,
      }),
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(onRestoreOnline).not.toHaveBeenCalled();
    expect(onlineResult.current.pendingDraft?.values).toEqual({ name: "Draf Offline" });

    act(() => {
      onlineResult.current.restoreDraft();
    });

    expect(onRestoreOnline).toHaveBeenCalledWith({ name: "Draf Offline" });
    expect(onlineResult.current.pendingDraft).toBeNull();
  });
});
