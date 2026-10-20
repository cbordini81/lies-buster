import React, { useState, useEffect, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { UserCircle, Mail, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import CommunityList from "./CommunityList";

// Lazy-load sub-views so they don't bloat the initial Community chunk
const CommunityDetail = React.lazy(() => import("./CommunityDetail"));
const ThreadDetail = React.lazy(() => import("./ThreadDetail"));
const UserProfile = React.lazy(() => import("./UserProfile"));
const DirectMessages = React.lazy(() => import("./DirectMessages"));

function ViewLoader() {
  return (
    <div className="flex justify-center py-10">
      <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
    </div>
  );
}

export default function CommunityHub({ intent, onIntentHandled }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [view, setView] = useState("list");
  const [communityId, setCommunityId] = useState(null);
  const [threadId, setThreadId] = useState(null);
  const [messageRecipient, setMessageRecipient] = useState(null);

  // Arrived from the notification bell — open the thread or the conversation
  // the notification points at, then clear the request so it fires once.
  useEffect(() => {
    if (!intent) return;
    if (intent.kind === "message" && intent.partner_id) {
      setMessageRecipient({ id: intent.partner_id, name: intent.actor_name || t("community.member") });
      setView("messages");
    } else if (intent.thread_id) {
      setCommunityId(intent.community_id || null);
      setThreadId(intent.thread_id);
      setView("thread");
    }
    onIntentHandled?.();
  }, [intent]);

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
      {view === "profile" && (
        <Suspense fallback={<ViewLoader />}>
          <UserProfile user={user} onBack={backToList} />
        </Suspense>
      )}
      {view === "messages" && (
        <Suspense fallback={<ViewLoader />}>
          <DirectMessages
            user={user}
            initialRecipientId={messageRecipient?.id}
            initialRecipientName={messageRecipient?.name}
            onBack={backToList}
          />
        </Suspense>
      )}
      {view === "community" && communityId && (
        <Suspense fallback={<ViewLoader />}>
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
        </Suspense>
      )}
      {view === "thread" && threadId && (
        <Suspense fallback={<ViewLoader />}>
          <ThreadDetail
            threadId={threadId}
            authorName={authorName}
            currentUserId={currentUserId}
            isAdmin={isAdmin}
            userMilestones={user?.total_milestones_reached || []}
            onBack={backToCommunity}
            onMessageUser={startMessage}
          />
        </Suspense>
      )}
    </div>
  );
}