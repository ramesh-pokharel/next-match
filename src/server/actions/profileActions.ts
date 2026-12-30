"use server";

import { Member } from "@/generated/prisma/client";
import { requiredAuthUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { profileEditSchema } from "@/lib/schemas/profileEditSchema";
import { profileSchema } from "@/lib/schemas/registerSchema";

import { ActionResult } from "@/lib/types/actionResult";

import { revalidatePath } from "next/cache";
import { z } from "zod";

// `data` is typed `unknown` on purpose: a server action can be called with any payload,
// so we only trust what profileSchema returns.
export async function updateProfile(data: unknown): Promise<ActionResult> {
  const user = await requiredAuthUser();

  const parsed = profileEditSchema.safeParse(data);
  if (!parsed.success) {
    return {
      status: "error",
      error: "Please fix the highlighted fields",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const { name, description, city, country } = parsed.data; // already trimmed by the schema

    await prisma.member.update({
      where: { userId: user.id },
      data: {
        name,
        description,
        city,
        country,
        user: { update: { name } },
      },
    });
    revalidatePath("/members");
    revalidatePath(`/members/${user.id}`);
    return { status: "success", data: undefined };
  } catch (e) {
    console.log(e);
    return { status: "error", error: "Update failed. Please try again." };
  }
}

export async function updateLastActive() {
  const user = await requiredAuthUser();
  if (!user.profileComplete || user.role === "admin") return null;
  await prisma.member
    .update({
      where: { userId: user.id },
      data: { updated: new Date() },
    })
    .catch((e) => {
      console.log(e);
    });
}

export async function createMemberProfile(data: unknown): Promise<ActionResult<Member>> {
  try {
    const user = await requiredAuthUser();
    const parsed = profileSchema.safeParse(data);
    if(!parsed.success){
      return {status: "error", error: "Please fix the highlighted fields",
        fieldErrors: z.flattenError(parsed.error).fieldErrors
      };
    }
    const {gender, dateOfBirth, description, city, country}= parsed.data;
    const memberData = {
      name: user.name,
      gender,
      dateOfBirth: new Date(dateOfBirth),
      description,
      city,
      country
    };
    const [member] = await prisma.$transaction([
      prisma.member.upsert({
        where: {userId: user.id},
        update: memberData,
        create: {userId: user.id, ...memberData},
      
      }),
      prisma.user.update({
        where: { id: user.id },
        data: { profileComplete: true },
      }),
    ]);

    return { status: "success", data: member };
  } catch (e) {
    console.log(e);
    return { status: "error", error: "Failed to create member profile" };
  }
}
