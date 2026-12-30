import {
  fetchCurrentUserLikeIds,
  fetchLikedMembers,
} from "@/server/actions/likes";
import ListTabs from "./ListTabs";

export const instant = false;

const ListsPage = async ({
  searchParams,
}: {
  searchParams: PageProps<"/lists">["searchParams"];
}) => {
  
  const { type } = await searchParams;

  //these two don't depend on each other, run them in parallel
  const [likeIds, members] = await Promise.all([
    fetchCurrentUserLikeIds(),
    fetchLikedMembers(type),
  ]);

  return (
    <div className="mt-24 mx-10">
      <ListTabs likeIds={likeIds} members={members} />
    </div>
  );
};

export default ListsPage;
