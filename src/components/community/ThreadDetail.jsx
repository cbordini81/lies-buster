import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import ThreadDiscussion from "@/components/community/ThreadDiscussion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import UserBadge from "@/components/UserBadge";

export default function ThreadDetail({ threadId, authorName, currentUserId, userMilestones = [], onBack }) {
  const [thread, setThread] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyCount, setReplyCount] = useState(0);
  const [cursor, setCursor] = useState(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [t, page, count] = await Promise.all([
        base44.entities.Thread.get(threadId),
        base44.entities.Reply.filter({ thread_id: threadId }, { sort: "-created_date", limit: 50 }),
        base44.entities.Reply.count({ thread_id: threadId }),
      ]);
      setThread(t);
      setReplies(page.items);
      setCursor(page.has_more ? page.next_cursor : null);
      setReplyCount(count);
    } catch (e) {
      toast({ title: "Couldn't load thread", description: e.message, variant: "destructive" });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [threadId]);

  const replyPosted = (reply) => {
    setReplies((previous) => [reply, ...previous]);
    base44.entities.Reply.count({ thread_id: threadId }).then(setReplyCount);
  };

  const loadMore = async () => {
    setLoadingMore(true);
    try {
      const page = await base44.entities.Reply.filter({ thread_id: threadId }, { sort: "-created_date", limit: 50, cursor });
      setReplies((previous) => [...previous, ...page.items]);
      setCursor(page.has_more ? page.next_cursor : null);
    } catch (e) {
      toast({ title: "Couldn't load replies", description: e.message, variant: "destructive" });
    } finally {
      setLoadingMore(false);
    }
  };

  const deleteReply = async (id) => {
    try {
      await base44.entities.Reply.delete(id);
      load();
    } catch (e) {
      toast({ title: "Couldn't delete reply", description: e.message, variant: "destructive" });
    }
  };

  return localize(
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to community
      </button>

      {loading || !thread ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <>
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm mb-5">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">{thread.title}</h2>
            <p className="text-[15px] text-slate-600 mt-3 leading-relaxed whitespace-pre-wrap">{thread.body}</p>
            <p className="text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-100 flex items-center gap-1">
              {thread.created_by_id === currentUserId && userMilestones.length > 0 && (
                <UserBadge reached={userMilestones} size={15} />
              )}
              by {thread.author_name || "Anonymous"} · {new Date(thread.created_date).toLocaleString()}
            </p>
          </Card>

          <ThreadDiscussion key={threadId} threadId={threadId} authorName={authorName} currentUserId={currentUserId} />
        </>
      )}
    </div>
  );
}