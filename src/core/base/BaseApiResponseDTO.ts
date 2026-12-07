import type { FieldErrors } from "@/core/errors/ValidationError";

export interface ApiSuccessResponse<TData> {
  readonly ok: true;
  readonly data: TData;
}

export interface ApiErrorResponse {
  readonly ok: false;
  readonly code: string;
  readonly message: string;
  readonly fieldErrors?: FieldErrors;
}

export type BaseApiResponseDTO<TData> = ApiSuccessResponse<TData> | ApiErrorResponse;
