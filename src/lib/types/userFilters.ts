import { PagingParams } from "./pageTypes";

export const DEFAULT_PAGE_SIZE = 12;

export type UserFilters = {
    ageRange: number[];
    orderBy: string;
    gender: string[];
    withPhoto: boolean;
} & PagingParams;