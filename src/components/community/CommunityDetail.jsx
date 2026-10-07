import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import CommunityThreadComposer from "@/components/community/CommunityThreadComposer";
import ThreadDiscussion from "@/components/community/ThreadDiscussion";
import { ArrowLeft, Plus, Loader2, Trash2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

import UserBadge from "@/components/UserBadge";

export default function CommunityDetail({ communityId, authorName, currentUserId, isAdmin, userMilestones = [], onBack, onOpenThread, onMessageUser }) {
  const [community, setCommunity] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showComposer, setShowComposer] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const [c, t] = await Promise.all([
        base44.entities.Community.get(communityId),
        base44.entities.Thread.filter({ community_id: communityId }, "-created_date", 50),
      ]);
      setCommunity(c);
      setThreads(t);
    } catch (e) {
      toast({ title: "Couldn't load community", description: e.message, variant: "destructive" });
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
      toast({ title: "Couldn't delete thread", description: e.message, variant: "destructive" });
    }
  };

  return localize(
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4" /> All threads
      </button>

      {loading || !community ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="flex items-start gap-3 min-w-0">
              <span className="text-3xl">{community.emoji || "💬"}</span>
              <div className="min-w-0">
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{community.name}</h2>
                <p className="text-xs text-violet-500 mt-0.5">{community.category || "General"}</p>
                {community.description && <p className="text-sm text-slate-500 mt-1.5 leading-relaxed whitespace-pre-wrap break-words">{community.description}</p>}
                <p className="text-[11px] text-slate-400 mt-2">by {community.author_name || "Anonymous"}</p>
              </div>
            </div>
            <Button type="button" onClick={() => { setShowComposer(true); document.getElementById("community-thread-title")?.focus(); }} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shrink-0">
              <Plus className="w-4 h-4 mr-1.5" /> New thread
            </Button>
          </div>

          {showComposer && <CommunityThreadComposer key={communityId} communityId={communityId} authorName={authorName} onPosted={onOpenThread} onCancel={() => setShowComposer(false)} />}

          <ThreadDiscussion key={communityId} threadId={communityId} authorName={authorName} currentUserId={currentUserId} />

          {threads.length > 0 && (
            <div className="space-y-3">
              {threads.map((t) => (
                <Card key={t.id} className="p-4 rounded-2xl border-slate-200/80 shadow-sm hover:border-violet-300 transition">
                  <button onClick={() => onOpenThread(t.id)} className="text-left w-full">
                    <h3 className="font-semibold text-slate-900">{t.title}</h3>
                    <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-snug">{t.body}</p>
                  </button>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      {t.created_by_id === currentUserId && userMilestones.length > 0 && (
                        <UserBadge reached={userMilestones} size={15} />
                      )}
                      by {t.author_name || "Anonymous"} · {new Date(t.created_date).toLocaleDateString()}
                    </span>
                    <div className="flex items-center gap-2">
                      {t.created_by_id && t.created_by_id !== currentUserId && onMessageUser && (
                        <button
                          onClick={() => onMessageUser(t.created_by_id, t.author_name || "Member")}
                          className="text-violet-400 hover:text-violet-600"
                          title="Send private message"
                        >
                          <Mail className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {(t.created_by_id === currentUserId || isAdmin) && (
                        <button onClick={() => deleteThread(t.id)} className="text-slate-400 hover:text-rose-500">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}