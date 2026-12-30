
export type PagingParams = {
    page?: number;
    pageSize?: number;
}

export type PaginatedResponse<T> = {
    items: T[];
    totalCount: number
}