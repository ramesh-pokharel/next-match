import { useEffect } from "react";
import { usePresenceStore } from "./usePresenceStore"
import { getPusherClient } from "../pusher-client";
import { Members, PresenceChannel } from "pusher-js";
import { updateLastActive } from "@/server/actions/profileActions";
import { useShallow } from "zustand/shallow";

type PresenceMember = {id: string, info: unknown}

export const usePresence = (userId: string | null) => {

    const {set, add, remove} = usePresenceStore(
        useShallow(s => ({set: s.set, add: s.add, remove: s.remove}))
    );

    useEffect(() => {
        if(!userId) return;

        const handleSetMembers = (memberIds:string[]) =>  {
            set(memberIds);
        }
        const handleAddMember = (memberid: string) => {
            add(memberid);
        }
        const handleRemoveMember = (memberId: string) => {
            remove(memberId);
        }

        const channel = getPusherClient().subscribe("presence-nm") as PresenceChannel;
        channel.bind("pusher:subscription_succeeded", (members: Members) => {
            handleSetMembers(Object.keys(members.members));
            void updateLastActive();
        });

        channel.bind("pusher:member_added", (member:PresenceMember) => {
            handleAddMember(member.id);
        });

         channel.bind("pusher:member_removed", (member:PresenceMember) => {
            handleRemoveMember(member.id);
        });
        return () => {
            channel.unbind_all();
            getPusherClient().unsubscribe("presence-nm");
        }
    }, [add, remove, set, userId]);
    
}