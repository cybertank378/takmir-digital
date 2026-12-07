import { type NextRequest, NextResponse } from "next/server";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { WorshipPlaceType } from "@/libs/enums";
import type { ExportPublicDirectoryCsvUseCase } from "@/modules/portal/application/usecases/ExportPublicDirectoryCsvUseCase";
import type { GetPublicDashboardUseCase } from "@/modules/portal/application/usecases/GetPublicDashboardUseCase";
import type { GetPublicDirectoryUseCase } from "@/modules/portal/application/usecases/GetPublicDirectoryUseCase";
import type { GetPublicRegionsUseCase } from "@/modules/portal/application/usecases/GetPublicRegionsUseCase";
import type {
  PublicDirectoryFilter,
  PublicWorshipPlaceType,
} from "@/modules/portal/domain/types/PortalTypes";

function parseDirectoryFilter(request: NextRequest): PublicDirectoryFilter {
  const { searchParams } = new URL(request.url);
  const rawType = searchParams.get("type");
  const type: PublicWorshipPlaceType | undefined =
    rawType === WorshipPlaceType.MASJID || rawType === WorshipPlaceType.MUSHOLLA
      ? rawType
      : undefined;

  return {
    search: searchParams.get("search") ?? undefined,
    districtCode: searchParams.get("districtCode") ?? undefined,
    type,
  };
}

export class PublicPortalController {
  constructor(
    private readonly getDashboardUseCase: GetPublicDashboardUseCase,
    private readonly getDirectoryUseCase: GetPublicDirectoryUseCase,
    private readonly exportCsvUseCase: ExportPublicDirectoryCsvUseCase,
    private readonly getRegionsUseCase: GetPublicRegionsUseCase,
  ) {}

  async getRegions(): Promise<NextResponse> {
    const result = await this.getRegionsUseCase.execute();
    return resultToHttpResponse(result);
  }

  async getDashboard(): Promise<NextResponse> {
    const result = await this.getDashboardUseCase.execute();
    return resultToHttpResponse(result);
  }

  async getDirectory(request: NextRequest): Promise<NextResponse> {
    const filter = parseDirectoryFilter(request);
    const result = await this.getDirectoryUseCase.execute(filter);
    return resultToHttpResponse(result);
  }

  async exportCsv(request: NextRequest): Promise<NextResponse> {
    const filter = parseDirectoryFilter(request);
    const result = await this.exportCsvUseCase.execute(filter);
    if (!result.ok) {
      return resultToHttpResponse(result);
    }

    return new NextResponse(result.value, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="direktori-masjid-takmirdigital.csv"',
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  }
}
