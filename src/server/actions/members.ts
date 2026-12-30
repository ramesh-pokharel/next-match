import { Member } from "@/generated/prisma/client";
import { requiredAuthUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { PaginatedResponse } from "@/lib/types/pageTypes";
import { DEFAULT_PAGE_SIZE, UserFilters } from "@/lib/types/userFilters";
import { addYears } from "date-fns";
import { cache } from "react";

export async function getMembers(params: UserFilters): Promise<PaginatedResponse<Member>> {
  const currentUser = await requiredAuthUser();

  const [minAge, maxAge] = params.ageRange;
  const currentDate = new Date();
  const minDob = addYears(currentDate, -(maxAge + 1));
  const maxDob = addYears(currentDate, -minAge);
  const orderBySelector = params.orderBy === "created" ? "created" : "updated";
  const selectedGender = params.gender; //params.gender?.toString()?.split(",") || ["male", "female"];
  const pageNumber = Number(params?.page) || 1;
  const pageSize = Number(params?.pageSize) || DEFAULT_PAGE_SIZE;
  const withPhoto = params.withPhoto;

  const where = {
    AND: [
      { dateOfBirth: { gte: minDob, lte: maxDob } },
      { gender: { in: selectedGender } },
      ...(withPhoto === true ? [{image: {not: null}}] : []),
    ],

    NOT: { userId: currentUser.id },
  };

  try {
    const totalCount = await prisma.member.count(({where}));
    const items= await prisma.member.findMany({
        where,
        orderBy: { [orderBySelector]: "desc" },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      });
      

    return {items, totalCount};

  } catch (e) {
    console.log(e);
    return {items: [], totalCount: 0}
  }
}

export const getMemberByUserId = cache(async (userId: string) => {
  try {
    return await prisma.member.findUnique({ where: { userId } });
  } catch (e) {
    console.log(e);
  }
});


