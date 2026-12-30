import { Channel } from "pusher-js";
import { useEffect, useEffectEvent} from "react";
import { getPusherClient } from "../pusher-client";
import { usePathname, useSearchParams } from "next/navigation";
import { useMessageStore } from "./useMessageStore";
import { MessageDto } from "../types/messageDto";

import { messageToast } from "@/components/MessageToast";
import { likeToast } from "@/components/LikeToast";

export const useNotifications = (userId: string | null) => {
  
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const add = useMessageStore((state) => state.add);
  const updateUnreadCount = useMessageStore((state) => state.updateUnreadCount);

  const onNewMessage = useEffectEvent((message: MessageDto) => {
    //console.log("message:new", pathname, message);
    if(pathname === "/messages" && 
        searchParams.get("container")!== "outbox"){
            add(message);
            updateUnreadCount(1);
    }else if(pathname !== `/members/${message.senderId}/chat`){
        messageToast(message);
        updateUnreadCount(1);
    }
  })

  const onNewLike = useEffectEvent(
    (data: {name: string; image: string; userId: string}) => {
        likeToast(data);
    },
  );


  useEffect(() => {
    if (!userId) return;
    const channel: Channel = getPusherClient().subscribe(`private-${userId}`);
    
    const handleMessage = (m: MessageDto) => onNewMessage(m);
    const handleLike = (d: {name: string; image: string; userId: string}) => onNewLike(d);

    channel.bind("message:new", handleMessage);
    channel.bind("like:new", handleLike);
    return () => {
      channel.unbind("message:new", handleMessage);
      channel.unbind("like:new", handleLike);
      channel.unsubscribe();
    };
  }, [userId]);

 
};
