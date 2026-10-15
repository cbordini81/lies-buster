import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import ThreadDiscussion from "@/components/community/ThreadDiscussion";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import UserBadge from "@/components/UserBadge";

export default function ThreadDetail({ threadId, authorName, currentUserId, isAdmin, userMilestones = [], onBack, onMessageUser }) {
  const { t } = useLanguage();
  const [thread, setThread] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    base44.entities.Thread.get(threadId).then(setThread).catch((e) => {
      toast({ title: t("community.couldntLoadThread"), description: e.message, variant: "destructive" });
    }).finally(() => setLoading(false));
  }, [threadId]);

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4" /> {t("community.backToCommunity")}
      </button>

      {loading || !thread ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : (
        <>
          <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm mb-5">
            <h2 className="text-xl font-semibold tracking-tight text-violet-600" style={{ color: "#7c3aed" }}>{thread.title}</h2>
            <p className="text-[15px] text-slate-600 mt-3 leading-relaxed whitespace-pre-wrap">{thread.body}</p>
            <div className="text-[11px] text-slate-400 mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1">
                {thread.created_by_id === currentUserId && userMilestones.length > 0 && (
                  <UserBadge reached={userMilestones} size={15} />
                )}
                {t("community.by")} {thread.author_name || t("community.anonymous")} · {new Date(thread.created_date).toLocaleString()}
              </span>
              {thread.created_by_id && thread.created_by_id !== currentUserId && onMessageUser && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onMessageUser(thread.created_by_id, thread.author_name || t("community.member"))}
                  className="h-7 rounded-full text-violet-600 border-violet-200 hover:bg-violet-50"
                >
                  <Mail className="w-3 h-3 mr-1" /> {t("community.message")}
                </Button>
              )}
            </div>
          </Card>

          <ThreadDiscussion key={threadId} threadId={threadId} authorName={authorName} currentUserId={currentUserId} isAdmin={isAdmin} />
        </>
      )}
    </div>
  );
}