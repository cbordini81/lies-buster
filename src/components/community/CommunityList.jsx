import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Users, Plus, Loader2, MessagesSquare, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const EMOJIS = ["💬", "🔮", "🛡️", "💜", "🌙", "✨", "🃏", "🕯️", "🌿", "🦋"];

export default function CommunityList({ authorName, isAdmin, currentUserId, onOpen }) {
  const { t } = useLanguage();
  const [communities, setCommunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", category: "", emoji: "💬" });
  const [creating, setCreating] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const items = await base44.entities.Community.list("-created_date", 50);
      setCommunities(items);
    } catch (e) {
      setCommunities([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const deleteCommunity = async (id) => {
    try {
      await base44.entities.Community.delete(id);
      load();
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
    } catch (e) {
      toast({ title: t("community.couldntCreate"), description: e.message, variant: "destructive" });
    }
    setCreating(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-5 gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-violet-500" /> {t("community.heading")}
          </h2>
          <p className="text-sm text-slate-500 mt-1">{t("community.openThreadHint")}</p>
        </div>
        <Button onClick={() => setShowForm((s) => !s)} className="bg-violet-600 hover:bg-violet-700 text-white rounded-full shrink-0">
          <Plus className="w-4 h-4 mr-1.5" /> {t("community.createThread")}
        </Button>
      </div>

      {showForm && (
        <Card className="p-5 mb-5 rounded-2xl border-slate-200/80 shadow-sm space-y-3">
          <div className="flex flex-wrap gap-1">
            {EMOJIS.map((e) => (
              <button
                key={e}
                onClick={() => setForm((f) => ({ ...f, emoji: e }))}
                className={`text-xl w-9 h-9 rounded-lg ${form.emoji === e ? "bg-violet-100 ring-1 ring-violet-300" : "hover:bg-slate-100"}`}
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

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : communities.length === 0 ? (
        <Card className="p-10 text-center rounded-2xl border-slate-200/80">
          <MessagesSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-sm text-slate-500">{t("community.noThreadsYet")}</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {communities.map((c) => (
            <div key={c.id} className="relative">
              <button onClick={() => onOpen(c.id)} className="text-left w-full">
                <Card className="p-4 rounded-2xl border-slate-200/80 shadow-sm hover:border-violet-300 hover:shadow transition h-full">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{c.emoji || "💬"}</span>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-slate-900 truncate">{c.name}</h3>
                      <p className="text-xs text-violet-500 mt-0.5">{c.category || t("community.general")}</p>
                      <p className="text-sm text-slate-500 mt-1.5 line-clamp-2 leading-snug">{c.description || t("community.noDescription")}</p>
                      <p className="text-[11px] text-slate-400 mt-2">{t("community.by")} {c.author_name || t("community.anonymous")}</p>
                    </div>
                  </div>
                </Card>
              </button>
              {(isAdmin || c.created_by_id === currentUserId) && (
                <button onClick={() => deleteCommunity(c.id)} className="absolute top-2 right-2 p-1.5 rounded-lg bg-white/90 text-slate-400 hover:text-rose-500 shadow-sm" title={isAdmin && c.created_by_id !== currentUserId ? t("community.deleteAdmin") : t("community.delete")}>
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}