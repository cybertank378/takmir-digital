import { NextResponse } from "next/server";
import type { BaseApiResponseDTO } from "@/core/base/BaseApiResponseDTO";
import type { Result } from "@/core/base/Result";
import type { DomainError } from "@/core/errors/DomainError";
import { ValidationError } from "@/core/errors/ValidationError";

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
      { status: successStatus },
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
      { status: error.statusCode },
    );
  }

  return NextResponse.json(
    {
      ok: false,
      code: error.code,
      message: error.message,
    },
    { status: error.statusCode },
  );
}
