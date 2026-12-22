import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, Plus, Loader2, MessagesSquare, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useCommunities } from "./useCommunities";
import { useQueryClient } from "@tanstack/react-query";
import PullToRefresh from "@/components/PullToRefresh";

const EMOJIS = ["💬", "🔮", "🛡️", "💜", "🌙", "✨", "🃏", "🕯️", "🌿", "🦋"];

export default function CommunityList({ authorName, isAdmin, currentUserId, onOpen }) {
  const { t } = useLanguage();
  const { data: communities = [], isLoading: loading } = useCommunities();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "", emoji: "💬" });
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["communities", "recent"] });
  const refresh = () => queryClient.refetchQueries({ queryKey: ["communities", "recent"] });

  const deleteCommunity = async (id) => {
    try {
      await base44.entities.Community.delete(id);
      invalidate();
    } catch (e) {
      toast({ title: t("community.couldntDelete"), description: e.message, variant: "destructive" });
    }
  };

  const create = async () => {
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      const res = await base44.functions.invoke("create-community-post", {
        type: "community",
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim() || t("community.general"),
        emoji: form.emoji
      });
      setForm({ name: "", description: "", category: "", emoji: "💬" });
      setShowForm(false);
      onOpen(res.data?.id);
      invalidate();
    } catch (e) {
      toast({ title: t("community.couldntCreate"), description: e.message, variant: "destructive" });
    }
    setCreating(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight flex items-center gap-2" style={{ color: "#7c3aed" }}>
            <Users className="w-6 h-6 text-violet-500" /> {t("community.heading")}
          </h2>
          <p className="text-sm text-muted-foreground mt-1">{t("community.openThreadHint")}</p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shrink-0">
          <Plus className="w-4 h-4 mr-1.5" /> {t("community.createThread")}
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 mb-5 rounded-2xl border-border shadow-sm space-y-3">
          <div className="flex flex-wrap gap-1">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                className={`text-xl w-11 h-11 sm:w-9 sm:h-9 rounded-lg ${form.emoji === e ? "bg-violet-100 ring-1 ring-violet-300" : "hover:bg-muted"}`}
              >
                {e}
              </button>
            ))}
          </div>
          <label htmlFor="new-discussion-title" className="block text-sm text-foreground">{t("community.threadTitle")}</label>
          <Input id="new-discussion-title" placeholder={t("community.threadTitlePlaceholder")} value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} autoFocus />
          <Input placeholder={t("community.categoryPlaceholder")} value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} />
          <label htmlFor="new-discussion-message" className="block text-sm text-foreground">{t("community.firstMessage")}</label>
          <Textarea id="new-discussion-message" placeholder={t("community.openingMessagePlaceholder")} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} className="min-h-[120px]" />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowForm(false)}>{t("community.cancel")}</Button>
            <Button onClick={create} disabled={!form.name.trim() || creating} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full">
              {creating ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Plus className="w-4 h-4 mr-1.5" />} {t("community.createThreadBtn")}
            </Button>
          </div>
        </Card>
      )}

      <PullToRefresh onRefresh={refresh}>
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : communities.length === 0 ? (
        <Card className="p-10 text-center rounded-2xl border-border">
          <MessagesSquare className="w-8 h-8 text-muted-foreground/60 mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">{t("community.noThreadsYet")}</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {communities.map((c) => (
            <div key={c.id} className="relative">
              <button onClick={() => onOpen(c.id)} className="text-left w-full">
                <Card className="p-4 rounded-2xl border-border shadow-sm hover:border-violet-300 hover:shadow transition h-full">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{c.emoji || "💬"}</span>
                    <div className="min-w-0">
                      <h3 className="font-semibold truncate" style={{ color: "#7c3aed" }}>{c.name}</h3>
                      <p className="text-xs text-violet-500 mt-0.5">{c.category || t("community.general")}</p>
                      <p className="text-sm text-muted-foreground mt-1.5 line-clamp-2 leading-snug">{c.description || t("community.noDescription")}</p>
                      <p className="text-[11px] text-muted-foreground/80 mt-2">{t("community.by")} {c.author_name || t("community.anonymous")}</p>
                    </div>
                  </div>
                </Card>
              </button>
              {(isAdmin || c.created_by_id === currentUserId) && (
                <button onClick={() => deleteCommunity(c.id)} className="absolute top-1 right-1 w-11 h-11 flex items-center justify-center rounded-lg bg-card/80 text-muted-foreground hover:text-rose-500 shadow-sm" title={isAdmin && c.created_by_id !== currentUserId ? t("community.deleteAdmin") : t("community.delete")}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
      </PullToRefresh>
    </div>
  );
}