import { type NextRequest, NextResponse } from "next/server";
import { err } from "@/core/base/Result";
import { UnauthorizedError } from "@/core/errors/DomainError";
import { handleZodError } from "@/core/errors/handleZodError";
import { resultToHttpResponse } from "@/core/utils/HttpResultHandler";
import { getIpAddressFromHeaders } from "@/libs/network/getIpAddress";
import type { ReportsService } from "@/modules/reports/application/services/ReportsService";
import type { ReportActor } from "@/modules/reports/domain/types/ReportMetadata";
import { exportReportQuerySchema } from "@/modules/reports/infrastructure/validators/reports.validator";

export type ReportsActorResolver = (request: NextRequest) => Promise<ReportActor | null>;

export class ReportsController {
  constructor(
    private readonly service: ReportsService,
    private readonly resolveActor: ReportsActorResolver,
  ) {}

  async handleExport(request: NextRequest): Promise<NextResponse> {
    const actor = await this.resolveActor(request);
    if (!actor) {
      return resultToHttpResponse(
        err(new UnauthorizedError("Sesi tidak valid atau telah berakhir.")),
      );
    }

    const rawEntries = Object.fromEntries(
      [...request.nextUrl.searchParams.entries()].filter(([, value]) => value.trim() !== ""),
    );
    const parsed = exportReportQuerySchema.safeParse(rawEntries);
    if (!parsed.success) {
      return resultToHttpResponse(err(handleZodError(parsed.error)));
    }

    const result = await this.service.exportReport(actor, parsed.data, {
      ipAddress: getIpAddressFromHeaders(request.headers),
      userAgent: request.headers.get("user-agent"),
    });

    if (!result.ok) {
      return resultToHttpResponse(result);
    }

    if (result.value.kind === "json") {
      return NextResponse.json(
        { ok: true, data: result.value.payload },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    return new NextResponse(result.value.content, {
      status: 200,
      headers: {
        "Content-Type": result.value.contentType,
        "Content-Disposition": `attachment; filename="${result.value.filename}"`,
        "Cache-Control": "no-store",
      },
    });
  }
}
