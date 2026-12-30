"use client";

import { getPusherClient } from "@/lib/pusher-client";
import { MessageDto } from "@/lib/types/messageDto";
import { useEffect, useRef, useState } from "react";
import MessageBox from "./MessageBox";
import {
  getUnreadMessageCount,
  markMessagesAsRead,
} from "@/server/actions/messages";
import { useMessageStore } from "@/lib/hooks/useMessageStore";
import ChatForm from "./ChatForm";
import { useParams } from "next/navigation";
import { Channel } from "pusher-js";
import { Chip } from "@heroui/react";
import { User } from "better-auth";

type Props = {
  initialMessages: MessageDto[];
  currentUser: User;
  chatId: string;
};

const MessageList = ({ initialMessages, currentUser, chatId }: Props) => {

  const [liveMessages, setLiveMessages] = useState(initialMessages);
  const [readAt, setReadAt] = useState<Record<string, string>>({});
  const setUnreadCount = useMessageStore((state) => state.setUnreadCount);
  useParams<{ userId: string; }>();
  const [isTyping, setIsTyping] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const channelRef = useRef<Channel | null>(null);
  const [typingName, setTypingName] = useState("");

  useEffect(() => {
    getUnreadMessageCount().then(setUnreadCount);
  }, [chatId, setUnreadCount]);

  useEffect(() => {
    const pusher = getPusherClient();
    const channel = pusher.subscribe(chatId);
    channelRef.current = channel;

    const handleNewMessage = (message: MessageDto) => {
      setLiveMessages((prevState) => [...prevState, message]);
      //both receive the event, only recipient mark it as read
      if (message.senderId !== currentUser.id) {
        void markMessagesAsRead([message.id], message.senderId);
      }
    };

    const handleReadMessages = (messageIds: string[]) => {
      const now = new Date().toISOString();
      setReadAt((prev) => ({
        ...prev,
        ...Object.fromEntries(messageIds.map((id) => [id, now])),
      }));
    };

    const handleTyping = (name:string) => {
      
        setIsTyping(true);
        setTypingName(name);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
          setIsTyping(false);
        }, 3000);
      
    };

    channel.bind("message:new", handleNewMessage);
    channel.bind("messages:read", handleReadMessages);
    channel.bind("client-typing", handleTyping);

    return () => {
      channel.unbind("message:new", handleNewMessage);
      channel.unbind("messages:read", handleReadMessages);
      channel.unbind("client-typing", handleTyping);
      pusher.unsubscribe(chatId);
      channelRef.current = null;
      if(timeoutRef.current) clearTimeout(timeoutRef.current);//stop timer after leaving
    };
  }, [chatId, currentUser.id]);

  const messages = [
    ...initialMessages,
    ...liveMessages.filter(
      (live) => !initialMessages.some((m) => m.id === live.id),
    ),
  ].map((m) => ({ ...m, dateRead: m.dateRead ?? readAt[m.id] ?? null }));

  const lastTypingSent = useRef(0);
  const triggerTyping = () => {
    const now = Date.now();
    if(!channelRef.current?.subscribed || now - lastTypingSent.current < 1500) return;
    lastTypingSent.current = now;
    channelRef.current.trigger("client-typing", currentUser.name);
    
  };

  return (
    <div className="relative flex flex-col flex-1">
      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-2">
        {messages?.length === 0 ? (
          <p>No messages yet. Start the conversation</p>
        ) : (
          <>
            {messages?.map((message) => (
              <MessageBox
                key={message.id}
                message={message}
                currentUserId={currentUser.id}
              />
            ))}
          </>
        )}
      </div>
      {isTyping && (
        <Chip color="accent" variant="secondary" className="w-fit rounded-md absolute bottom-14">
          {typingName} is typing...
        </Chip>
      )}
      <ChatForm triggerTyping={triggerTyping} />
    </div>
  );
};
export default MessageList;
