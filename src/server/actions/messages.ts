"use server";

import { requiredAuthUser } from "@/lib/auth";
import { mapMessageToMessageDto } from "@/lib/mappings";
import prisma from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher";
import { chatSchema, ChatSchema } from "@/lib/schemas/chatSchema";
import { ActionResult } from "@/lib/types/actionResult";
import { MessageDto } from "@/lib/types/messageDto";
import { createChatId, handlePrismaError } from "@/lib/util";
import { revalidatePath } from "next/cache";

export async function createMessage(
  recipientUserId: string,
  data: ChatSchema,
): Promise<ActionResult<MessageDto>> {
  try {
    const user = await requiredAuthUser();
    const validated = chatSchema.safeParse(data);

    if (!validated.success)
      return { status: "error", error: validated.error.issues[0].message };
    const { text } = validated.data;
    const message = await prisma.message.create({
      data: {
        text,
        recipientId: recipientUserId,
        senderId: user.id,
      },
      select: messageSelect,
    });
    const messageDto = mapMessageToMessageDto(message);
    await pusherServer.trigger(
      createChatId(user.id, recipientUserId),
      "message:new",
      messageDto,
    );
    await pusherServer.trigger(
      `private-${recipientUserId}`,
      "message:new",
      messageDto,
    );
    revalidatePath(`/members/${recipientUserId}/chat`);
    revalidatePath("/messages");
    
    return { status: "success", data: messageDto };
  } catch (e) {
    return handlePrismaError(e);
  }
}

export async function getMessageThread(recipientId: string) {
  try {
    const user = await requiredAuthUser();
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          {
            senderId: user.id,
            recipientId,
            senderDeleted: false,
          },
          {
            senderId: recipientId,
            recipientId: user.id,
            recipientDeleted: false,
          },
        ],
      },
      orderBy: {
        created: "asc",
      },
      select: messageSelect,
    });
    const readMessageIds = messages
      .filter(
        (m) =>
          m.dateRead === null &&
          m.recipient?.userId === user.id &&
          m.sender?.userId === recipientId,
      )
      .map((m) => m.id);
    let readCount = 0;

    if (readMessageIds.length > 0) {
      await prisma.message.updateMany({
        where: {
          id: { in: readMessageIds },
          // senderId: recipientId,
          // recipientId: user.id,
          // dateRead: null,
        },
        data: {
          dateRead: new Date(),
        },
      });

      await pusherServer.trigger(
        createChatId(recipientId, user.id),
        "messages:read",
        readMessageIds,
      );
      readCount = readMessageIds.length;
    }
    return {
      messages: messages.map((message) => mapMessageToMessageDto(message)),
      readCount,
    };
  } catch (e) {
    console.log(e);
    throw e;
  }
}

export async function getMessagesByContainer(
  container = "inbox",
  cursor?: string,
  limit = 2,
) {
  const user = await requiredAuthUser();

  const messages = await prisma.message.findMany({
    where: {
      AND: [
        container === "outbox"
          ? {
              senderId: user.id,
              senderDeleted: false,
              recipientId: { not: null },
            }
          : {
              recipientId: user.id,
              recipientDeleted: false,
              senderId: { not: null },
            },

        cursor ? { created: { lte: new Date(cursor) } } : {},
      ],
    },
    orderBy: { created: "desc" },
    select: messageSelect,
    take: limit + 1,
  });

  let nextCursor: string | undefined;
  if (messages.length > limit) {
    const nextItem = messages.pop();
    nextCursor = nextItem?.created.toISOString();
  } 

  const messagesToReturn = messages.map((message) =>
    mapMessageToMessageDto(message),
  );
  return { messages: messagesToReturn, nextCursor };
}

const messageSelect = {
  id: true,
  text: true,
  created: true,
  dateRead: true,
  sender: {
    select: {
      userId: true,
      name: true,
      image: true,
    },
  },
  recipient: {
    select: {
      userId: true,
      name: true,
      image: true,
    },
  },
};

export async function deleteMessage(
  messageId: string,
  isOutbox: boolean,
): Promise<ActionResult<void>> {
  try {
    const user = await requiredAuthUser();
    await prisma.message.updateMany({
      where: isOutbox
        ? { id: messageId, senderId: user.id }
        : { id: messageId, recipientId: user.id },
      data: isOutbox ? { senderDeleted: true } : { recipientDeleted: true },
    });

    await prisma.message.deleteMany({
      where: {
        id: messageId,
        senderDeleted: true,
        recipientDeleted: true,
      },
    });
    revalidatePath("/messages");
    return { status: "success", data: undefined };
  } catch (e) {
    console.log(e);
    return handlePrismaError(e);
  }
}

export async function markMessagesAsRead(
  messageIds: string[],
  senderId: string,
): Promise<ActionResult<void>> {
  try {
    const user = await requiredAuthUser();
    //only find it if it was sent to me and is unread
    const { count } = await prisma.message.updateMany({
      where: {
        id: { in: messageIds },
        senderId,
        recipientId: user.id,
        dateRead: null,
      },
      data: { dateRead: new Date() },
    });

    if (count > 0) {
      await pusherServer.trigger(
        createChatId(senderId, user.id),
        "messages:read",
        messageIds, //handleReadMessages expects list
      );
      revalidatePath("/messages"); //refresh bold rows
    }

    return { status: "success", data: undefined };
  } catch (e) {
    console.log(e);
    return handlePrismaError(e);
  }
}

export async function getUnreadMessageCount() {
  try {
    const user = await requiredAuthUser();
    return await prisma.message.count({
      where: {
        recipientId: user.id,
        dateRead: null,
        recipientDeleted: false,
      },
    });
  } catch (e) {
    console.log(e);
    throw e;
  }
}
