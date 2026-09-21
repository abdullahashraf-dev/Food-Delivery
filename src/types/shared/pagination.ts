export const PAGINATION_DEFAULTS = {
  PAGE: 1,
  LIMIT: 10,
} as const;

export interface PaginationQuery {
  page?: number;
  limit?: number;
}

export interface PaginationParams {
  skip: number;
  take: number;
}

export interface PaginatedRows<T> {
  rows: T[];
  total: number;
}

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  limit: number;
  total: number;
}

export function toPaginationParams(query?: Partial<PaginationQuery>): PaginationParams {
  const page = query?.page && query.page > 0 ? query.page : PAGINATION_DEFAULTS.PAGE;
  const limit = query?.limit && query.limit > 0 ? query.limit : PAGINATION_DEFAULTS.LIMIT;

  return {
    skip: (page - 1) * limit,
    take: limit,
  };
}

