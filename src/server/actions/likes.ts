
"use server";

import {  requiredAuthUser } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { likeTypeSchema } from "@/lib/schemas/likesSchema";
import { revalidatePath } from "next/cache";

export async function toggleLikeMember(targetUserId: string, isLiked?: boolean){

    try{
        const user = await requiredAuthUser();
        if(isLiked){
            //delete like
            await prisma.like.delete({
                where: {
                    sourceUserId_targetUserId: {
                        sourceUserId: user.id,
                        targetUserId
                    }
                }
            });
        }else{
            //create like
            const like = await prisma.like.create({
                data: {
                  sourceUserId: user.id,
                  targetUserId  
                },
                select: {
                    sourceMember: {
                        select: {
                            name: true,
                            image: true,
                            userId: true
                        }
                    }
                }
            });

            await pusherServer.trigger(`private-${targetUserId}`, "like:new", {
                name: like.sourceMember.name,
                image: like.sourceMember.image,
                userId: like.sourceMember.userId
            });
        }
        revalidatePath("/members");
        revalidatePath(`/members/${targetUserId}`);
    }catch(e){
        console.log(e);
    }
}



export async function fetchCurrentUserLikeIds(){
    try{
        const user = await requiredAuthUser();
        const likes = await prisma.like.findMany({
            where: {
                sourceUserId: user.id
            },
            select: {
                targetUserId: true
            }
        })

        return likes.map(like => like.targetUserId);
    }catch(e){
        console.log(e);
        throw e;
    }
}

export async function fetchLikedMembers(rawType?: unknown){
    // server actions can be called with anything, so validate here too
    const type = likeTypeSchema.parse(rawType);
    try{
        const user = await requiredAuthUser();
        switch (type) {
            case "target":
                return await fetchTargetLikes(user.id);
            case "source":
                return await fetchSourceLikes(user.id);
            case "mutual":
                return await fetchMutualLikes(user.id);
        }
    }catch(e){
        console.log(e);
        throw e;
    }
}

async function fetchTargetLikes(id: string) {
    //return users that current user has liked
    const targets = await prisma.like.findMany({
        where: {sourceUserId: id},
        select: {targetMember: true}
    })
    return targets.map(x => x.targetMember);
}

async function fetchSourceLikes(id: string) {
    //return users that like current user
    const sources = await prisma.like.findMany({
        where: {targetUserId: id},
        select: {sourceMember: true}
    })
    return sources.map(x => x.sourceMember);
}

async function fetchMutualLikes(id: string) {
    //return mutual likes
    const likedUsers = await prisma.like.findMany({
        where: {sourceUserId: id},
        select: {targetUserId: true}
    });
    const likedIds = likedUsers.map(x => x.targetUserId);
    const mutualList = await prisma.like.findMany({
        where: {
            AND: [
                {targetUserId: id},
                {sourceUserId: {in: likedIds}}
            ]
        },
        select: {sourceMember: true}
    });
    
    return mutualList.map(x => x.sourceMember);

}

