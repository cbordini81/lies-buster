import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Loader2, Send, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import UserBadge from "@/components/UserBadge";

export default function ThreadDetail({ threadId, authorName, currentUserId, userMilestones = [], onBack }) {
  const [thread, setThread] = useState(null);
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [t, r] = await Promise.all([
        base44.entities.Thread.get(threadId),
        base44.entities.Reply.filter({ thread_id: threadId }, "created_date", 100),
      ]);
      setThread(t);
      setReplies(r);
    } catch (e) {
      toast({ title: "Couldn't load thread", description: e.message, variant: "destructive" });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [threadId]);

  const postReply = async () => {
    if (!body.trim()) return;
    setPosting(true);
    try {
      await base44.entities.Reply.create({
        body: body.trim(),
        thread_id: threadId,
        author_name: authorName,
      });
      setBody("");
      load();
    } catch (e) {
      toast({ title: "Couldn't post reply", description: e.message, variant: "destructive" });
    }
    setPosting(false);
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

          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            {replies.length} {replies.length === 1 ? "reply" : "replies"}
          </h3>

          <div className="space-y-3 mb-5">
            {replies.map((r) => (
              <Card key={r.id} className="p-4 rounded-xl border-slate-200/80 shadow-sm">
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{r.body}</p>
                <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                  <span className="text-[11px] text-slate-400">by {r.author_name || "Anonymous"} · {new Date(r.created_date).toLocaleString()}</span>
                  {r.created_by_id === currentUserId && (
                    <button onClick={() => deleteReply(r.id)} className="text-slate-400 hover:text-rose-500">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </Card>
            ))}
            {replies.length === 0 && !loading && (
              <p className="text-sm text-slate-400 text-center py-4">No replies yet. Be the first to respond.</p>
            )}
          </div>

          <Card className="relative z-10 p-4 rounded-2xl border-slate-200/80 shadow-sm">
            <Textarea
              placeholder="Write a reply…"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="min-h-[90px] resize-y"
              style={{ transform: "translateZ(0)" }}
            />
            <div className="flex justify-end mt-2">
              <Button onClick={postReply} disabled={!body.trim() || posting} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full">
                {posting ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Send className="w-4 h-4 mr-1.5" />} Reply
              </Button>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}