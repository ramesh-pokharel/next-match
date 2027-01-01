import { getMembers } from "@/server/actions/members";
import MemberCard from "./MemberCard";

import { fetchCurrentUserLikeIds } from "@/server/actions/likes";
import Filters from "./Filters";
import { DEFAULT_PAGE_SIZE, UserFilters } from "@/lib/types/userFilters";
import EmptyState from "./EmptyState";
import MembersPagination from "./MembersPagination";


export const instant = false;

async function MembersPage({
  searchParams,
}: {
  searchParams: PageProps<"/members">["searchParams"];
}) {

  const filters = parseFilters(await searchParams);
  const { items: members, totalCount } = await getMembers(filters);
  const likeIds = await fetchCurrentUserLikeIds();
  return (
    <div className="flex flex-col flex-1 h-screen -mt-24">
      <Filters totalCount={totalCount}/>

      {!members || members.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="p-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
            {members?.map((member) => (
              <MemberCard key={member.id} member={member} likeIds={likeIds} />
            ))}
          </div>
          <MembersPagination totalCount={totalCount} />
        </>
      )}
    </div>
  );
}

function parseFilters(
  sp: Record<string, string | string[] | undefined>,
): UserFilters {
  const [min, max] = String(sp.ageRange ?? "18,100")
    .split(",")
    .map(Number);

  return {
    ageRange: [min || 18, max || 100],
    orderBy: sp.orderBy === "created" ? "created" : "updated",
    gender:
      typeof sp.gender === "string" ? sp.gender.split(",") : ["male", "female"],
    page: Number(sp.page) || 1,
    pageSize: Math.min(Math.max(Number(sp.pageSize) || DEFAULT_PAGE_SIZE, 1), 50),
    withPhoto: sp.withPhoto !== "false",
  };
}

export default MembersPage;
