"use client";

import DeleteButton from "@/components/DeleteButton";
import StartButton from "@/components/StartButton";
import { Photo } from "@/generated/prisma/client";
import { authClient } from "@/lib/auth-client";
import { deleteImage, setMainImage } from "@/server/actions/photoActions";
import { User } from "better-auth";
import {useRouter} from "next/navigation";
import clsx from "clsx";

import { useTransition } from "react";

type Props = {
  photo: Photo;
  user: User;
};
const PhotoButtons = ({ photo, user }: Props) => {
  const [isMainPending, startMainTransition] = useTransition();
  const [isDeletePending, startDeleteTransition] = useTransition();
  const router = useRouter();
  const canSetMain = photo.status === "approved";

  const onSetMain = (photo: Photo) => {
    if (!canSetMain) return;
    startMainTransition(async () => {
      await setMainImage(photo.id);
      await authClient.getSession({query: {disableCookieCache: true}});
      
    });
    router.refresh();
  };

  const onDeleteImage = (photo: Photo) => {
    if (photo.url === user.image) return null;
    startDeleteTransition(async () => {
      await deleteImage(photo.id);
    });
  };

  return (
    <>
      <div
        onClick={() => onSetMain(photo)}
        className={clsx("absolute top-0 left-0 z-50", {
          "opacity-40 cursor-not-allowed pointer-events-none": !canSetMain,
        })}
      >
        <StartButton
          selected={photo.url === user.image}
          loading={isMainPending}
        />
      </div>
      <div
        onClick={() => onDeleteImage(photo)}
        className="absolute top-0 right-0 z-50"
      >
        <DeleteButton
          disabled={photo.url === user.image}
          loading={isDeletePending}
        />
      </div>
    </>
  );
};

export default PhotoButtons;
