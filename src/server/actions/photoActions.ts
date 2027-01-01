"use server";

import { getCurrentUser, requiredAuthUser } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function addImage(url: string, publicId: string) {
  const user = await requiredAuthUser();

  const cloud = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const exists = await prisma.photo.findFirst({ where: { publicId } });
  if (exists || !url.startsWith(`https://res.cloudinary.com/${cloud}/`)) {
    throw new Error("Invalid image");
  }
  const member = await prisma.member.update({
    where: { userId: user.id },
    data: {
      photos: {
        create: [{ url, publicId }],
      },
    },
  });
  revalidatePath(`/members/${member.userId}/photos`);
}

export async function setMainImage(photoId: string) {
  const user = await requiredAuthUser();
  const photo = await prisma.photo.findFirst({
    where: { id: photoId, member: { userId: user.id } },
  });

  if (!photo) throw new Error("Photo not found");

  if (photo.status !== "approved") {
    throw new Error("Only approved photos can be used as main");
  }
  const result = await prisma.user.update({
    where: { id: user.id },
    data: {
      image: photo.url,
      member: {
        update: {
          image: photo.url,
        },
      },
    },
  });
  revalidatePath(`/members/${user.id}/photos`);
  revalidatePath(`/members`);
  return result;
}

export async function deleteImage(photoId: string) {
  const user = await requiredAuthUser();
  const photo = await prisma.photo.findFirst({
    where: { id: photoId, member: { userId: user.id } },
    include: { member: { select: { image: true } } },
  });

  if (!photo) throw new Error("Photo not found");
  if (photo.url === user.image)
    throw new Error("You can't delete your main photo.");

  await prisma.photo.delete({
    where: { id: photo.id },
  });
  if (photo.publicId) {
    await cloudinary.v2.uploader.destroy(photo.publicId);
  }
  revalidatePath(`/members/${user.id}/photos`);
}

export async function getMemberPhotosByUserId(userId: string) {
  const currentUser = await getCurrentUser();
  const isOwner = currentUser?.id === userId;
  const member = await prisma.member.findUnique({
    where: { userId },
    select: {
      photos: {
        where: isOwner ? {} : { status: "approved" },
      },
    },
  });
  return member?.photos;
}
