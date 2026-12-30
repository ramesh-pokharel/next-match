"use client";

import type { MessageDto } from "@/lib/types/messageDto";
import { formatShortDateTime, timeAgo, transformImageUrl } from "@/lib/util";
import { Avatar } from "@heroui/react";
import clsx from "clsx";
import { useEffect, useRef } from "react";

type Props = {
  message: MessageDto;
  currentUserId?: string;
};
const MessageBox = ({ message, currentUserId }: Props) => {
  const isCurrentUserSender = message.senderId === currentUserId;
  const messageEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messageEndRef.current)
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messageEndRef]);

  const renderAvatar = () => (
    <div className="self-end shrink-0">
      <Avatar>
        <Avatar.Image
          alt={message.senderName}
          src={transformImageUrl(message.senderImage) || "/user.png"}
        />
        <Avatar.Fallback>{message.senderName.charAt(0)}</Avatar.Fallback>
      </Avatar>
    </div>
  );

  return (
    <div
      ref={messageEndRef}
      className={clsx("flex gap-2 mb-3", 
        {
        "justify-end": isCurrentUserSender,
        "justify-start": !isCurrentUserSender,
      })}
    >
      {!isCurrentUserSender && renderAvatar()}

      <div
        className={clsx(
          "flex flex-col gap-1 max-w-[70%] min-w-48 px-4 py-3 text-gray-900",
          {
            "rounded-l-xl rounded-tr-xl bg-blue-200": isCurrentUserSender,
            "rounded-r-xl rounded-tl-xl bg-green-300": !isCurrentUserSender,
          },
        )}
      >
        {/* row 1: name and date */}
        <div
          className="flex items-center justify-between gap-4"
        >
          <span className="text-sm font-semibold">
            {isCurrentUserSender ? "You" : message.senderName}
          </span>
          <span
            className="text-xs text-gray-500"
          >
            {formatShortDateTime(new Date(message.created))}
          </span>
        </div>

        {/* row 2: message */}
        <p
          className={clsx("text-sm whitespace-pre-wrap wrap-break-word", {
            "font-bold": !isCurrentUserSender && !message.dateRead,
          })}
        >
          {message.text}
        </p>

        {/* row 3: read time, only on your own
  messages */}
        {isCurrentUserSender && message.dateRead && (
          <span
            className="text-xs text-gray-500 self-end"
          >
            Read {timeAgo(message.dateRead)}
          </span>
        )}
      </div>

      {isCurrentUserSender && renderAvatar()}
    </div>
  );
};
export default MessageBox;
