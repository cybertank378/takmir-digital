export interface PaginationInputDTO {
  readonly page: number;
  readonly limit: number;
}

export interface PaginatedResultDTO<TItem> {
  readonly items: readonly TItem[];
  readonly total: number;
  readonly page: number;
  readonly limit: number;
  readonly totalPages: number;
}
