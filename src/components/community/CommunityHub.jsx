import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { UserCircle } from "lucide-react";
import { base44 } from "@/api/base44Client";
import CommunityList from "./CommunityList";
import CommunityDetail from "./CommunityDetail";
import ThreadDetail from "./ThreadDetail";
import UserProfile from "./UserProfile";

export default function CommunityHub() {
  const [view, setView] = useState("list");
  const [communityId, setCommunityId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const authorName = (user?.display_name?.trim() || user?.full_name || user?.email || "Anonymous");
  const currentUserId = user?.id;
  const isAdmin = user?.role === "admin";

  const openCommunity = (id) => { setCommunityId(id); setView("community"); };
  const openThread = (id) => { setThreadId(id); setView("thread"); };
  const backToList = () => { setView("list"); setCommunityId(null); };
  const backToCommunity = () => { setView("community"); setThreadId(null); };

  return localize(
    <div>
      {view === "list" && (
        <div className="flex justify-end mb-3">
          <Button variant="outline" size="sm" onClick={() => setView("profile")} className="rounded-full text-slate-600">
            <UserCircle className="w-4 h-4 mr-1.5" /> My Profile
          </Button>
        </div>
      )}
      {view === "list" && <CommunityList authorName={authorName} isAdmin={isAdmin} currentUserId={currentUserId} onOpen={openCommunity} />}
      {view === "profile" && <UserProfile user={user} onBack={backToList} />}
      {view === "community" && communityId && (
        <CommunityDetail
          communityId={communityId}
          authorName={authorName}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          userMilestones={user?.total_milestones_reached || []}
          onBack={backToList}
          onOpenThread={openThread}
        />
      )}
      {view === "thread" && threadId && (
        <ThreadDetail
          threadId={threadId}
          authorName={authorName}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          userMilestones={user?.total_milestones_reached || []}
          onBack={backToCommunity}
        />
      )}
    </div>
  );
}