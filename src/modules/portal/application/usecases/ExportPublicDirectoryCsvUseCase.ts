import { ok, type Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import type { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import type { PublicDirectoryFilter } from "@/modules/portal/domain/types/PortalTypes";
import { sanitizeCsvCell } from "@/modules/portal/domain/utils/portalSanitizers";

const CSV_HEADERS = [
  "Kode LTMNU",
  "Nama Tempat Ibadah",
  "Jenis",
  "Kecamatan",
  "Kelurahan",
  "Alamat Lengkap",
  "Tipologi",
  "Kapasitas Jamaah",
  "Identitas Ke-NU-an",
  "Kelengkapan Data (%)",
  "Latitude",
  "Longitude",
] as const;

export class ExportPublicDirectoryCsvUseCase {
  constructor(private readonly getDirectoryUseCase: GetPublicDirectoryUseCase) {}

  async execute(filter: PublicDirectoryFilter = {}): Promise<Result<string, DomainError>> {
    const directoryResult = await this.getDirectoryUseCase.execute(filter);
    if (!directoryResult.ok) {
      return directoryResult;
    }

    const lines: string[] = [CSV_HEADERS.map((header) => sanitizeCsvCell(header)).join(";")];

    for (const item of directoryResult.value) {
      const row = [
        sanitizeCsvCell(item.ltmnuCode),
        sanitizeCsvCell(item.name),
        sanitizeCsvCell(item.type),
        sanitizeCsvCell(item.districtName),
        sanitizeCsvCell(item.subDistrictName),
        sanitizeCsvCell(item.fullAddress),
        sanitizeCsvCell(item.typology ?? "-"),
        sanitizeCsvCell(item.capacity ?? ""),
        sanitizeCsvCell(item.keNuanIdentity ?? "-"),
        sanitizeCsvCell(item.completionPercentage),
        sanitizeCsvCell(item.latitude ?? ""),
        sanitizeCsvCell(item.longitude ?? ""),
      ].join(";");
      lines.push(row);
    }

    return ok(`\uFEFF${lines.join("\r\n")}`);
  }
}
