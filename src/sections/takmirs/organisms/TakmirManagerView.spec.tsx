// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TakmirManagerView } from "@/sections/takmirs/organisms/TakmirManagerView";

const upsertTakmirMock = vi.fn().mockResolvedValue({ ok: true, data: {} });
const listTakmirsMock = vi.fn().mockResolvedValue({ ok: true, data: [] });
const listNuAmanahMock = vi.fn().mockResolvedValue({ ok: true, data: [] });

vi.mock("@/modules/takmirs/presentation/hooks/useTakmirsApi", () => ({
  useTakmirsApi: () => ({
    upsertTakmir: upsertTakmirMock,
    listTakmirs: listTakmirsMock,
    listNuAmanah: listNuAmanahMock,
    toggleStatus: vi.fn(),
    softDeleteTakmir: vi.fn(),
    addNuAmanah: vi.fn(),
    deleteNuAmanah: vi.fn(),
  }),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("TakmirManagerView", () => {
  it("renders mosque identity banner and toggles conditional Nama Pesantren input", () => {
    render(
      <TakmirManagerView
        mosqueId="m-1"
        mosqueName="Masjid Agung Al-Ittihad"
        ltmnuCode="LTNU-367101-0001"
        initialTakmirs={[]}
        initialAmanahs={[]}
        references={{
          lastEducation: ["S1", "SMA/MA/SMK"],
          primaryRoles: ["Ketua", "Sekretaris"],
          bidangList: ["Idarah", "Imarah"],
          competencies: ["Administrasi", "Keuangan"],
        }}
      />,
    );

    expect(screen.getByText("Masjid Agung Al-Ittihad")).toBeTruthy();
    expect(screen.getByText("LTNU-367101-0001")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Masukkan nama pesantren")).toBeNull();

    fireEvent.click(screen.getByLabelText("Pernah"));
    expect(screen.getByPlaceholderText("Masukkan nama pesantren")).toBeTruthy();
  });

  it("switches to NU Amanah tab and reveals organization dropdowns when Jenis Organisasi is selected", () => {
    render(
      <TakmirManagerView
        mosqueId="m-1"
        mosqueName="Masjid Agung Al-Ittihad"
        ltmnuCode="LTNU-367101-0001"
        initialTakmirs={[]}
        initialAmanahs={[]}
        references={{
          lastEducation: [],
          primaryRoles: [],
          bidangList: [],
          competencies: [],
        }}
      />,
    );

    fireEvent.click(screen.getByRole("tab", { name: /Takmir Berkhidmah di NU/i }));
    expect(screen.getByText("Riwayat Amanah NU")).toBeTruthy();
    expect(screen.queryByPlaceholderText("Contoh: Ketua, Sekretaris, Anggota")).toBeNull();

    const jenisSelect = screen.getByLabelText(/Jenis Organisasi/i);
    fireEvent.change(jenisSelect, { target: { value: "BANOM" } });
    expect(screen.getByPlaceholderText("Contoh: Ketua, Sekretaris, Anggota")).toBeTruthy();
  });
});
