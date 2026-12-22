import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CommunityThreadComposer from "@/components/community/CommunityThreadComposer";
import ThreadDiscussion from "@/components/community/ThreadDiscussion";
import { ArrowLeft, Plus, Loader2, Trash2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";

import UserBadge from "@/components/UserBadge";
import PullToRefresh from "@/components/PullToRefresh";
import SafetyActions from "@/components/community/SafetyActions";
import useBlockedMembers from "@/hooks/useBlockedMembers";

export default function CommunityDetail({ communityId, authorName, currentUserId, isAdmin, userMilestones = [], onBack, onOpenThread, onMessageUser }) {
  const { t } = useLanguage();
  const [community, setCommunity] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const { toast } = useToast();
  // A blocked member's threads stay out of the list.
  const { isBlocked } = useBlockedMembers();

  // silent = a pull-to-refresh, which keeps the threads on screen instead of
  // swapping them for the spinner.
  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [c, threadItems] = await Promise.all([
        base44.entities.Community.get(communityId),
        base44.entities.Thread.filter({ community_id: communityId }, "-created_date", 50),
      ]);
      setCommunity(c);
      setThreads(threadItems);
    } catch (e) {
      toast({ title: t("community.couldntLoad"), description: e.message, variant: "destructive" });
    }
    setLoading(false);
  };

  useEffect(() => {
    setShowComposer(false);
    load();
  }, [communityId]);

  const deleteThread = async (id) => {
    try {
      await base44.entities.Thread.delete(id);
      load();
    } catch (e) {
      toast({ title: t("community.couldntDelete"), description: e.message, variant: "destructive" });
    }
  };

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-[44px] mb-4">
        <ArrowLeft className="w-4 h-4" /> {t("community.allThreads")}
      </button>

      {loading || !community ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground/80" />
        </div>
      ) : (
        <>
          {/* The title and the button share the top row, and the description
              runs the full width beneath them. Kept in the button's row, the
              description was squeezed into a column a couple of words wide on
              a phone. */}
          <div className="mb-5">
            <div className="flex items-start gap-3">
              <span className="text-2xl sm:text-3xl shrink-0">{community.emoji || "💬"}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl sm:text-2xl font-semibold tracking-tight break-words" style={{ color: "#7c3aed" }}>{community.name}</h2>
                <p className="text-xs text-violet-500 mt-0.5">{community.category || t("community.general")}</p>
              </div>
              <Button type="button" onClick={() => { setShowComposer(true); document.getElementById("community-thread-title")?.focus(); }} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shrink-0 h-9 px-3 text-xs sm:h-9 sm:px-4 sm:text-sm">
                <Plus className="w-4 h-4 mr-1" /> {t("community.createThread")}
              </Button>
            </div>
            {community.description && <p className="mt-3 text-[15px] sm:text-sm text-white leading-relaxed whitespace-pre-wrap break-words">{community.description}</p>}
            <p className="text-[11px] text-muted-foreground/80 mt-2">{t("community.by")} {community.author_name || t("community.anonymous")}</p>
          </div>

          {showComposer && <CommunityThreadComposer key={communityId} communityId={communityId} authorName={authorName} onPosted={onOpenThread} onCancel={() => setShowComposer(false)} />}

          <ThreadDiscussion key={communityId} threadId={communityId} authorName={authorName} currentUserId={currentUserId} />

          <PullToRefresh onRefresh={() => load(true)}>
          {threads.length > 0 && (
            <div className="space-y-3">
              {threads.filter((threadItem) => !isBlocked(threadItem.created_by_id)).map((threadItem) => (
                <Card key={threadItem.id} className="p-4 rounded-2xl bg-neutral-900 border-neutral-800 shadow-sm hover:border-violet-500 transition">
                  <button onClick={() => onOpenThread(threadItem.id)} className="text-left w-full">
                    <h3 className="font-semibold text-white">{threadItem.title}</h3>
                    <p className="text-sm text-white mt-1 line-clamp-2 leading-snug">{threadItem.body}</p>
                  </button>
                  <div className="flex items-center justify-between gap-2 flex-wrap mt-3 pt-3 border-t border-neutral-800">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1 min-w-0">
                      {threadItem.created_by_id === currentUserId && userMilestones.length > 0 && (
                        <UserBadge reached={userMilestones} size={15} />
                      )}
                      {t("community.by")} {threadItem.author_name || t("community.anonymous")} · {new Date(threadItem.created_date).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      {threadItem.created_by_id && threadItem.created_by_id !== currentUserId && onMessageUser && (
                        <button
                          onClick={() => onMessageUser(threadItem.created_by_id, threadItem.author_name || t("community.member"))}
                          className="w-11 h-11 -my-4 flex items-center justify-center text-violet-400 hover:text-violet-600"
                          title={t("community.sendPrivateMessage")}
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {threadItem.created_by_id && threadItem.created_by_id !== currentUserId && (
                        <SafetyActions
                          contentType="thread"
                          contentId={threadItem.id}
                          excerpt={threadItem.body}
                          authorId={threadItem.created_by_id}
                          authorName={threadItem.author_name}
                          onBlocked={() => load(true)}
                          iconOnly
                        />
                      )}
                      {(threadItem.created_by_id === currentUserId || isAdmin) && (
                        <button onClick={() => deleteThread(threadItem.id)} className="w-11 h-11 -my-4 -mr-2 flex items-center justify-center text-muted-foreground hover:text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
          </PullToRefresh>
        </>
      )}
    </div>
  );
}