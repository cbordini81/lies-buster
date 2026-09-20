import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import CommunityList from "./CommunityList";
import CommunityDetail from "./CommunityDetail";
import ThreadDetail from "./ThreadDetail";

export default function CommunityHub() {
  const [view, setView] = useState("list");
  const [communityId, setCommunityId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const authorName = user?.full_name || user?.email || "Anonymous";
  const currentUserId = user?.id;

  const openCommunity = (id) => { setCommunityId(id); setView("community"); };
  const openThread = (id) => { setThreadId(id); setView("thread"); };
  const backToList = () => { setView("list"); setCommunityId(null); };
  const backToCommunity = () => { setView("community"); setThreadId(null); };

  return (
    <div>
      {view === "list" && <CommunityList authorName={authorName} onOpen={openCommunity} />}
      {view === "community" && communityId && (
        <CommunityDetail
          communityId={communityId}
          authorName={authorName}
          currentUserId={currentUserId}
          onBack={backToList}
          onOpenThread={openThread}
        />
      )}
      {view === "thread" && threadId && (
        <ThreadDetail
          threadId={threadId}
          authorName={authorName}
          currentUserId={currentUserId}
          onBack={backToCommunity}
        />
      )}
    </div>
  );
}