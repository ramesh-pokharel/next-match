import { Member } from "@/generated/prisma/client";
import { Card, CardFooter } from "@heroui/react";
import Link from "next/link";
import Image from "next/image";
import { calculateAge } from "@/lib/util";
import { transformImageUrl } from "@/lib/util";
import LikeButton from "@/components/LikeButton";
import PresenceDot from "@/components/PresenceDot";
type Props = {
  member: Member;
  likeIds?: string[];
};

const MemberCard = ({ member, likeIds }: Props) => {
  const hasLiked = likeIds?.includes(member.userId);
  return (
    <Card className="p-0 transition-all duration-300 hover:scale-105 hover:shadow-xl">
      <Link href={`/members/${member.userId}`}>
        <Image
          alt={member.name}
          width={500}
          height={500}
          sizes="(max-width: 768px) 110vw, 33vw"
          loading="eager"
          src={transformImageUrl(member?.image) || "/user.png"}
          unoptimized
          className="aspect-square object-cover relative"
        />
      </Link>
      <div className="absolute top-3 right-3 z-50">
        <LikeButton targetUserId={member.userId} hasLiked={hasLiked} />
      </div>
      <div className="absolute top-2 left-3 z-50">
        <PresenceDot member={member} />
      </div>
      <CardFooter className="flex w-full z-10 justify-start absolute bottom-0 overflow-hidden bg-linear-to-t from-black">
        <div className="flex flex-col text-white p-2">
          <span className="font-semibold">
            {member.name}, {calculateAge(member.dateOfBirth)}
          </span>
          <span className="text-sm">{member.city}</span>
        </div>
      </CardFooter>
    </Card>
  );
};
export default MemberCard;
