import { getMessagesByContainer } from "@/server/actions/messages";


import MessageTable from "./MessageTable";

export const instant = false;

const MessagesPage = async({ searchParams }: PageProps<"/messages">) => {
  
   const params = await searchParams;
  const container = params.container === "outbox" ? "outbox" : "inbox";
   const { messages, nextCursor } = await getMessagesByContainer(container);
  return (
    <MessageTable
      key={container}
      initialMessages={messages}
      container={container}
      initNextCursor={nextCursor}
    />
  );
};



export default MessagesPage;
