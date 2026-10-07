import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Plus, Loader2, MessageSquare, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";

import UserBadge from "@/components/UserBadge";

export default function CommunityDetail({ communityId, authorName, currentUserId, userMilestones = [], onBack, onOpenThread }) {
  const [community, setCommunity] = useState(null);
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", body: "" });
  const [creating, setCreating] = useState(false);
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
    load();
  }, [communityId]);

  const createThread = async () => {
    if (!form.title.trim() || !form.body.trim()) return;
    setCreating(true);
    try {
      await base44.entities.Thread.create({
        title: form.title.trim(),
        body: form.body.trim(),
        community_id: communityId,
        author_name: authorName,
      });
      setForm({ title: "", body: "" });
      setShowForm(false);
      load();
    } catch (e) {
      toast({ title: "Couldn't post thread", description: e.message, variant: "destructive" });
    }
    setCreating(false);
  };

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
        <ArrowLeft className="w-4 h-4" /> All communities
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
                {community.description && <p className="text-sm text-slate-500 mt-1.5 leading-relaxed">{community.description}</p>}
                <p className="text-[11px] text-slate-400 mt-2">by {community.author_name || "Anonymous"}</p>
              </div>
            </div>
            <Button onClick={() => setShowForm((s) => !s)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shrink-0">
              <Plus className="w-4 h-4 mr-1.5" /> New thread
            </Button>
          </div>

          {showForm && (
            <Card className="relative z-10 p-5 mb-5 rounded-2xl border-slate-200/80 shadow-sm space-y-3">
              <Input placeholder="Thread title" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
              <Textarea placeholder="Write your post…" value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} className="min-h-[120px]" style={{ transform: "translateZ(0)" }} />
              <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button onClick={createThread} disabled={!form.title.trim() || !form.body.trim() || creating} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full">
                  {creating ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <MessageSquare className="w-4 h-4 mr-1.5" />} Post
                </Button>
              </div>
            </Card>
          )}

          {threads.length === 0 ? (
            <Card className="p-10 text-center rounded-2xl border-slate-200/80">
              <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No threads yet. Start the conversation.</p>
            </Card>
          ) : (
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
                    {t.created_by_id === currentUserId && (
                      <button onClick={() => deleteThread(t.id)} className="text-slate-400 hover:text-rose-500">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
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