import React from "react";
import useThreadDiscussion from "@/components/community/useThreadDiscussion";
import ThreadMessageList from "@/components/community/ThreadMessageList";
import ThreadReplyComposer from "@/components/community/ThreadReplyComposer";

export default function ThreadDiscussion({ threadId, authorName, currentUserId, isAdmin }) {
  const discussion = useThreadDiscussion(threadId);
  return (
    <section className="mt-5">
      <ThreadMessageList discussion={discussion} currentUserId={currentUserId} isAdmin={isAdmin} />
      <ThreadReplyComposer threadId={threadId} authorName={authorName} onPosted={discussion.posted} />
    </section>
  );
}