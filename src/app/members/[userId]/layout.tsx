import { calculateAge } from "@/lib/util";
import { getMemberByUserId } from "@/server/actions/members";
import { buttonVariants, Card, Separator } from "@heroui/react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import MemberNav from "./MemberNav";
import SectionTitle from "./SectionTitle";

import { getCurrentUser } from "@/lib/auth";
import { transformImageUrl } from "@/lib/util";
import PresenceDot from "@/components/PresenceDot";
export const sections = [
  { name: "Profile", path: "", segment: null },
  { name: "Photos", path: "/photos", segment: "photos" },
  { name: "Chat", path: "/chat", segment: "chat" },
];

const Layout = ({ children, params }: LayoutProps<"/members/[userId]">) => {
  return (
    <div className="grid grid-cols-12 gap-5 h-[80vh]">
      <div className="col-span-3">
        <Card className="w-full mt-6 items-center h-[80vh]">
          <Suspense fallback={null}>
            <MemberSidebar params={params} />
          </Suspense>
          <Card.Footer className="w-full">
            <Link
              href="/members"
              className={buttonVariants({
                variant: "primary",
                className: "w-full",
              })}
            >
              Go back
            </Link>
          </Card.Footer>
        </Card>
      </div>

      <div className="col-span-9">
        <Card className="w-full mt-6 h-[80vh]">
          <Card.Header>
            <Suspense fallback={null}>
              <MemberSectionTitle params={params} />
            </Suspense>
          </Card.Header>
          <Separator />
          <Card.Content className="overflow-y-auto">
            <Suspense fallback={null}>{children}</Suspense>
          </Card.Content>
        </Card>
      </div>
    </div>
  );
};

async function MemberSidebar({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const member = await getMemberByUserId(userId);
  const currentUser = await getCurrentUser();
  const isCurrentUser = currentUser?.id === userId;

  if (!member) return notFound();

  return (
    <>
      <Image
        alt={member.name}
        width={500}
        height={500}
        sizes="(max-width: 768px) 110vw, 33vw"
        loading="eager"
        src={transformImageUrl(member?.image) || "/user.png"}
        unoptimized
        className="aspect-square object-cover relative rounded-full p-6"
      />
      <Card.Content>
        <div className="flex flex-col items-center">
          <div className="flex">
            <div className="text-2xl">
              {member.name}, {calculateAge(member.dateOfBirth)}
            </div>
            <PresenceDot member={member} />
          </div>

          <div className="text-sm text-foreground/50">
            {member.city}, {member.country}
          </div>
        </div>
        <Separator />
        <MemberNav
          userId={member.userId}
          sections={
            isCurrentUser
              ? sections.filter((x) => x.segment !== "chat")
              : sections
          }
        />
      </Card.Content>
    </>
  );
}

async function MemberSectionTitle({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  const currentUser = await getCurrentUser();
  const isCurrentUser = currentUser?.id === userId;
  return <SectionTitle isOwner={isCurrentUser} sections={sections} />;
}

export default Layout;
