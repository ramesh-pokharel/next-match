import { getMessageThread } from "@/server/actions/messages";
import { getCurrentUser } from "@/lib/auth";
import MessageList from "./MessageList";
import { unauthorized } from "next/navigation";
import { createChatId } from "@/lib/util";

export const instant = false;


const ChatPage = async ({
  params,
}: {
  params: PageProps<"/members/[userId]/chat">["params"];
}) => {
  const { userId } = await params;
  const { messages } = await getMessageThread(userId);
  const currentUser = await getCurrentUser();
  if (!currentUser) return unauthorized();
  const chatId = createChatId(userId, currentUser.id);
  return (
    <div className="flex flex-col h-full">
      <MessageList
        initialMessages={messages}
        currentUser={currentUser}
        chatId={chatId}
      />
    </div>
  );
};
export default ChatPage;
