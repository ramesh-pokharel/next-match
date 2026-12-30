
"use client";

import { authClient } from "@/lib/auth-client";
import { useMessageStore } from "@/lib/hooks/useMessageStore";
import { useNotifications } from "@/lib/hooks/useNotifications";
import { usePresence } from "@/lib/hooks/usePresence";
import { getUnreadMessageCount } from "@/server/actions/messages";
import { ReactNode, useEffect } from "react"


const Providers = ({children}: {children: ReactNode}) => {

    const session = authClient.useSession();
    const userId = session.data?.user.id || null;
    const setUnreadCount = useMessageStore(state => state.setUnreadCount);
    
    useEffect(() => {
      if(!userId){
        setUnreadCount(0);
        return;
      }
      getUnreadMessageCount().then(setUnreadCount);
    }, [userId, setUnreadCount]);

    usePresence(userId);
    useNotifications(userId);
  return (
    <>
  
    {children}
    
    </>
  )
}
export default Providers