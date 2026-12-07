// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FacilityInventoryPanel } from "@/sections/facilities/organisms/FacilityInventoryPanel";

const listFacilitiesMock = vi.fn().mockResolvedValue({
  ok: true,
  data: {
    summary: { totalTypes: 2, availableCount: 1 },
    items: [],
  },
});
const upsertFacilityMock = vi.fn().mockResolvedValue({ ok: true, data: {} });
const deleteFacilityMock = vi.fn().mockResolvedValue({ ok: true, data: {} });

vi.mock("@/modules/facilities/presentation/hooks/useFacilitiesApi", () => ({
  useFacilitiesApi: () => ({
    listFacilities: listFacilitiesMock,
    upsertFacility: upsertFacilityMock,
    deleteFacility: deleteFacilityMock,
    initializeDefaults: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("FacilityInventoryPanel", () => {
  it("renders summary counters, filters list by search, and submits inline form", async () => {
    render(
      <FacilityInventoryPanel
        mosqueId="m-1"
        mosqueName="Masjid Jami Al Fattah"
        ltmnuCode="LTNU-367101-0001"
        initialSummary={{ totalTypes: 2, availableCount: 1 }}
        initialItems={[
          {
            id: "f-1",
            mosqueId: "m-1",
            category: "Fasilitas Ibadah",
            name: "Mimbar Khutbah",
            unit: "Unit",
            qty: 1,
            condition: "Baik",
            notes: null,
            createdAt: new Date("2026-01-01T00:00:00Z"),
            updatedAt: new Date("2026-01-01T00:00:00Z"),
          },
          {
            id: "f-2",
            mosqueId: "m-1",
            category: "Aksesibilitas",
            name: "Ramp Kursi Roda",
            unit: "Unit",
            qty: 0,
            condition: null,
            notes: null,
            createdAt: new Date("2026-01-01T00:00:00Z"),
            updatedAt: new Date("2026-01-01T00:00:00Z"),
          },
        ]}
      />,
    );

    expect(screen.getByText("Masjid Jami Al Fattah")).toBeTruthy();
    expect(screen.getByText("Mimbar Khutbah")).toBeTruthy();
    expect(screen.getByText("Ramp Kursi Roda")).toBeTruthy();

    fireEvent.change(screen.getByPlaceholderText("Cari nama fasilitas..."), {
      target: { value: "Mimbar" },
    });
    expect(screen.getByText("Mimbar Khutbah")).toBeTruthy();
    expect(screen.queryByText("Ramp Kursi Roda")).toBeNull();

    fireEvent.change(screen.getByLabelText(/Kategori Fasilitas/i), {
      target: { value: "Fasilitas Ibadah" },
    });
    fireEvent.change(screen.getByLabelText(/Nama Fasilitas/i), {
      target: { value: "Lemari Arsip" },
    });
    fireEvent.change(screen.getByLabelText(/^Satuan/i), {
      target: { value: "Unit" },
    });
    fireEvent.change(screen.getByLabelText(/Jumlah/i), {
      target: { value: "3" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Simpan Data Fasilitas" }));

    await waitFor(() => {
      expect(upsertFacilityMock).toHaveBeenCalledWith(null, {
        mosqueId: "m-1",
        category: "Fasilitas Ibadah",
        name: "Lemari Arsip",
        unit: "Unit",
        qty: 3,
        condition: null,
        notes: null,
      });
    });
  });
});
