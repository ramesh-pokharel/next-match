"use client";

import MemberImage from "@/components/MemberImage";
import { Photo } from "@/generated/prisma/client";
import { approvePhoto, rejectPhoto } from "@/server/actions/admin";
import { Button, Spinner } from "@heroui/react";
import { useTransition } from "react";

type Props = {
  photo: Photo;
};

const ModerationCard = ({ photo }: Props) => {
  const [isApprovePending, startApproveTransition] = useTransition();
  const [isRejectPending, startRejectTransition] = useTransition();
  return (
    <div>
      <MemberImage photo={photo} enableLightbox/>
      <div className="flex gap-2 w-full mt-3">
        <Button
          isPending={isApprovePending}
          onPress={() => startApproveTransition(() => approvePhoto(photo.id))}
          className="flex-1"
        >
          {isApprovePending && <Spinner />}
          Approve
        </Button>

        <Button
          isPending={isRejectPending}
          onPress={() => startRejectTransition(() => rejectPhoto(photo.id))}
          className="flex-1"
          variant="danger"
        >
          {isRejectPending && <Spinner />}
          Reject
        </Button>
      </div>
    </div>
  );
};



export default ModerationCard;
