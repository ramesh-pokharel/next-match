"use client";

import { PaginationComponent } from "@/components/PaginationComponent";
import { DEFAULT_PAGE_SIZE } from "@/lib/types/userFilters";
import { useFilterParams } from "@/lib/hooks/useFilterParams";

type Props = {
  totalCount: number;
};

const MembersPagination = ({ totalCount }: Props) => {
  const { searchParams, commit } = useFilterParams();
  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Number(searchParams.get("pageSize")) || DEFAULT_PAGE_SIZE;

  return (
    <PaginationComponent
      page={page}
      itemsPerPage={pageSize}
      totalItems={totalCount}
      setPage={(page) => commit({ page: String(page) })}
      setPageSize={(size) => commit({ pageSize: String(size), page: null })}
    />
  );
};
export default MembersPagination;
