import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { UserCircle, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import CommunityList from "./CommunityList";
import CommunityDetail from "./CommunityDetail";
import ThreadDetail from "./ThreadDetail";
import UserProfile from "./UserProfile";
import DirectMessages from "./DirectMessages";

export default function CommunityHub() {
  const { t } = useLanguage();
  const [view, setView] = useState("list");
  const [communityId, setCommunityId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [user, setUser] = useState(null);
  const [messageRecipient, setMessageRecipient] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const authorName = (user?.display_name?.trim() || user?.full_name || user?.email || t("community.anonymous"));
  const currentUserId = user?.id;
  const isAdmin = user?.role === "admin";

  const openCommunity = (id) => { setCommunityId(id); setView("community"); };
  const openThread = (id) => { setThreadId(id); setView("thread"); };
  const backToList = () => { setView("list"); setCommunityId(null); };
  const backToCommunity = () => { setView("community"); setThreadId(null); };

  const startMessage = (recipientId, recipientName) => {
    setMessageRecipient({ id: recipientId, name: recipientName });
    setView("messages");
  };

  return (
    <div>
      {view === "list" && (
        <div className="flex justify-end mb-3 gap-2">
          <Button variant="outline" size="sm" onClick={() => { setMessageRecipient(null); setView("messages"); }} className="rounded-full text-slate-600">
            <Mail className="w-4 h-4 mr-1.5" /> {t("community.messages")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setView("profile")} className="rounded-full text-slate-600">
            <UserCircle className="w-4 h-4 mr-1.5" /> {t("community.myProfile")}
          </Button>
        </div>
      )}
      {view === "list" && <CommunityList authorName={authorName} isAdmin={isAdmin} currentUserId={currentUserId} onOpen={openCommunity} />}
      {view === "profile" && <UserProfile user={user} onBack={backToList} />}
      {view === "messages" && (
        <DirectMessages
          user={user}
          initialRecipientId={messageRecipient?.id}
          initialRecipientName={messageRecipient?.name}
          onBack={backToList}
        />
      )}
      {view === "community" && communityId && (
        <CommunityDetail
          communityId={communityId}
          authorName={authorName}
          currentUserId={currentUserId}
          isAdmin={isAdmin}
          userMilestones={user?.total_milestones_reached || []}
          onBack={backToList}
          onOpenThread={openThread}
          onMessageUser={startMessage}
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
          onMessageUser={startMessage}
        />
      )}
    </div>
  );
}