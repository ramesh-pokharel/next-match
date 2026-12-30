"use client";

import { Photo } from "@/generated/prisma/client";
import { useOverlayState } from "@heroui/react";
import { CldImage } from "next-cloudinary";
import Image from "next/image";
import AppModal from "./AppModal";
type Props = {
  photo: Photo;
  enableLightbox?: boolean;
};

const MemberImage = ({ photo, enableLightbox }: Props) => {
  const lightboxState = useOverlayState();

  const cardImage = photo.publicId ? (
    <CldImage
      alt="Image of member"
      src={photo.publicId}
      width={300}
      height={300}
      crop="fill"
      gravity="face"
      className="block w-[min(75vw,32rem)] max-h-[65vh] object-contain rounded-xl"
    />
  ) : (
    <Image
      alt="Image of member"
      width={300}
      height={300}
      loading="eager"
      sizes="(max-width: 768px) 100vw, 33vw"
      src={photo.url}
      className="block w-[min(75vw,32rem)] max-h-[65vh] object-contain rounded-xl"
    />
  );

  if (!enableLightbox) return <div>{cardImage}</div>;

  return (
    <>
      <div className="cursor-pointer" onClick={lightboxState.open}>
        {cardImage}
      </div>
      <AppModal
        state={lightboxState}
        dialogClassName="w-auto max-w-[90vw]! pt-14"
      >
        {/* eslint-disable-next-line @next/next/no-img-element*/}
        <img
          src={photo.url}
          alt="Image of member"
          className="max-h-[85vh] max-w-full w-auto h-auto block"
        />
      </AppModal>
    </>
  );
};

export default MemberImage;
