import React from "react";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Mail, Loader2, MessageCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import PullToRefresh from "@/components/PullToRefresh";

export default function ConversationList({ conversations, loading, onOpen, onBack, onRefresh }) {
  const { t } = useLanguage();
  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-[44px] mb-4">
        <ArrowLeft className="w-4 h-4" /> {t("dm.backToCommunities")}
      </button>
      <div className="flex items-center gap-2 mb-4">
        <Mail className="w-5 h-5 text-violet-500" />
        <h2 className="text-xl font-semibold tracking-tight text-foreground">{t("dm.privateMessages")}</h2>
      </div>
      <PullToRefresh onRefresh={onRefresh}>
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      ) : conversations.length === 0 ? (
        <Card className="p-8 rounded-2xl border-border shadow-sm text-center">
          <MessageCircle className="w-8 h-8 text-muted-foreground/60 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            {t("dm.noConversations")}
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {conversations.map((c) => (
            <button key={c.id} onClick={() => onOpen(c)} className="w-full text-left">
              <Card className="p-4 rounded-xl border-border shadow-sm hover:border-violet-200 hover:shadow transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                    {(c.name || "M").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-foreground truncate">{c.name}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 truncate">{c.lastMessage || ""}</p>
                  </div>
                  {c.unread > 0 && (
                    <span className="text-[10px] font-bold text-white bg-violet-500 rounded-full px-2 py-0.5 shrink-0">{c.unread}</span>
                  )}
                </div>
              </Card>
            </button>
          ))}
        </div>
      )}
      </PullToRefresh>
    </div>
  );
}