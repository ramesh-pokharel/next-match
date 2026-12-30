import { Prisma } from "@/generated/prisma/client";

export type MessageDto = {
  id: string;
  text: string;
  created: string;
  dateRead: string | null;
  senderId: string;
  senderName: string;
  senderImage: string | null;
  recipientId: string;
  recipientName: string;
  recipientImage: string | null;
};

export type MessageWithSenderRecipient = Prisma.MessageGetPayload<{
  select: {
    id: true;
    text: true;
    created: true;
    dateRead: true;
    sender: {
      select: {
        userId: true;
        name: true;
        image: true;
      };
    };
    recipient: {
      select: {
        userId: true;
        name: true;
        image: true;
      };
    };
  };
}>;
