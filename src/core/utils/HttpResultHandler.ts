import { NextResponse } from "next/server";
import type { BaseApiResponseDTO } from "@/core/base/BaseApiResponseDTO";
import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
  "CDN-Cache-Control": "no-store",
  Pragma: "no-cache",
  Expires: "0",
} as const;

export function resultToHttpResponse<TData>(
  result: Result<TData, DomainError>,
  successStatus = 200,
): NextResponse<BaseApiResponseDTO<TData>> {
  if (result.ok) {
    return NextResponse.json(
      {
        ok: true,
        data: result.value,
      },
      { status: successStatus, headers: NO_STORE_HEADERS },
    );
  }

  const error = result.error;
  if (error instanceof ValidationError) {
    return NextResponse.json(
      {
        ok: false,
        code: error.code,
        message: error.message,
        fieldErrors: error.fieldErrors,
      },
      { status: error.statusCode, headers: NO_STORE_HEADERS },
    );
  }

  return NextResponse.json(
    {
      ok: false,
      code: error.code,
      message: error.message,
    },
    { status: error.statusCode, headers: NO_STORE_HEADERS },
  );
}
