import React, { useEffect, useState, Suspense } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserCircle, Mail, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import CommunityList from "./CommunityList";
import BlockedMembers from "./BlockedMembers";
import lazyWithRetry from "@/lib/lazyWithRetry";

// Lazy-load sub-views so they don't bloat the initial Community chunk
const CommunityDetail = lazyWithRetry(() => import("./CommunityDetail"));
const ThreadDetail = lazyWithRetry(() => import("./ThreadDetail"));
const UserProfile = lazyWithRetry(() => import("./UserProfile"));
const DirectMessages = lazyWithRetry(() => import("./DirectMessages"));

function ViewLoader() {
  return (
    <div className="flex justify-center py-10">
      <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
    </div>
  );
}

// The open sub-view is read from the URL, so the back gesture walks
// list → community → thread instead of leaving the app:
//   /community                          the list
//   /community/c/:communityId           one community
//   /community/c/:communityId/t/:id     one thread
//   /community/t/:threadId              a thread opened from a notification
//   /community/messages[/:partnerId]    private messages
//   /community/profile                  own activity
const readPath = (pathname) => {
  const rest = String(pathname || "").split("/").filter(Boolean).slice(1);
  if (rest[0] === "messages") return { view: "messages", partnerId: rest[1] || null };
  if (rest[0] === "profile") return { view: "profile" };
  if (rest[0] === "t") return { view: "thread", communityId: null, threadId: rest[1] || null };
  if (rest[0] === "c") {
    const communityId = rest[1] || null;
    const threadId = rest[2] === "t" ? rest[3] || null : null;
    if (communityId && threadId) return { view: "thread", communityId, threadId };
    if (communityId) return { view: "community", communityId };
  }
  return { view: "list" };
};

export default function CommunityHub({ intent, onIntentHandled }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { view, communityId, threadId, partnerId } = readPath(location.pathname);
  const [partnerName, setPartnerName] = useState(null);

  // The name travels with the tap; on a cold open the conversation supplies it.
  useEffect(() => {
    if (location.state?.name) setPartnerName(location.state.name);
  }, [location.state]);

  // Arrived from the notification bell — open the thread or the conversation
  // the notification points at, then clear the request so it fires once.
  useEffect(() => {
    if (!intent) return;
    if (intent.kind === "message" && intent.partner_id) {
      setPartnerName(intent.actor_name || null);
      navigate(`/community/messages/${intent.partner_id}`, { replace: true });
    } else if (intent.thread_id) {
      navigate(
        intent.community_id
          ? `/community/c/${intent.community_id}/t/${intent.thread_id}`
          : `/community/t/${intent.thread_id}`,
        { replace: true }
      );
    }
    onIntentHandled?.();
  }, [intent]);

  const authorName = (user?.display_name?.trim() || user?.full_name || user?.email || t("community.anonymous"));
  const currentUserId = user?.id;
  const isAdmin = user?.role === "admin";

  const openCommunity = (id) => navigate(`/community/c/${id}`);
  const openThread = (id) =>
    navigate(communityId ? `/community/c/${communityId}/t/${id}` : `/community/t/${id}`);
  const backToList = () => navigate("/community");
  const backToCommunity = () => navigate(communityId ? `/community/c/${communityId}` : "/community");
  const startMessage = (recipientId, recipientName) =>
    navigate(`/community/messages/${recipientId}`, { state: { name: recipientName } });
  const openConversation = (conversation) =>
    navigate(`/community/messages/${conversation.id}`, { state: { name: conversation.name } });

  return (
    <div>
      {view === "list" && (
        <div className="flex justify-end mb-3 gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate("/community/messages")} className="rounded-full text-slate-600 dark:text-slate-300">
            <Mail className="w-4 h-4 mr-1.5" /> {t("community.messages")}
          </Button>
          <Button variant="outline" size="sm" onClick={() => navigate("/community/profile")} className="rounded-full text-slate-600 dark:text-slate-300">
            <UserCircle className="w-4 h-4 mr-1.5" /> {t("community.myProfile")}
          </Button>
        </div>
      )}
      {view === "list" && <CommunityList authorName={authorName} isAdmin={isAdmin} currentUserId={currentUserId} onOpen={openCommunity} />}
      {view === "list" && <BlockedMembers />}
      {view === "profile" && (
        <Suspense fallback={<ViewLoader />}>
          <UserProfile user={user} onBack={backToList} />
        </Suspense>
      )}
      {view === "messages" && (
        <Suspense fallback={<ViewLoader />}>
          <DirectMessages
            user={user}
            initialRecipientId={partnerId}
            initialRecipientName={partnerName}
            onBack={backToList}
            onOpenConversation={openConversation}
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