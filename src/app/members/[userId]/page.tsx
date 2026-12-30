import { getMemberByUserId } from "@/server/actions/members";
import { notFound } from "next/navigation";

import { getCurrentUser } from "@/lib/auth";
import ProfileForm from "./ProfileForm";

export const instant = false;

async function MemberDetailedPage({
  params,
}: {
  params: PageProps<"/members/[userId]">["params"];
}) {
  const { userId } = await params;
  const member = await getMemberByUserId(userId);
  const user = await getCurrentUser();

  if (!member) return notFound();
const isCurrentuser = member.userId === user?.id;

  return (
    <div>
      {isCurrentuser ? (
        <ProfileForm  member={member}/>
        ):(
          <div>{member.description}</div>
        )}
    </div>
  )
}

export default MemberDetailedPage