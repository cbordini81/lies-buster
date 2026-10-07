import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Mail, Loader2, MessageCircle } from "lucide-react";

export default function ConversationList({ conversations, loading, onOpen, onBack }) {
  return localize(
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to communities
      </button>
      <div className="flex items-center gap-2 mb-4">
        <Mail className="w-5 h-5 text-violet-500" />
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Private Messages</h2>
      </div>
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
        </div>
      ) : conversations.length === 0 ? (
        <Card className="p-8 rounded-2xl border-slate-200/80 shadow-sm text-center">
          <MessageCircle className="w-8 h-8 text-slate-300 mx-auto mb-3" />
          <p className="text-sm text-slate-500 leading-relaxed">
            No conversations yet. Open a community thread and tap "Message" on the author to start a private chat.
          </p>
        </Card>
      ) : (
        <div className="space-y-2.5">
          {conversations.map((c) => (
            <button key={c.id} onClick={() => onOpen(c)} className="w-full text-left">
              <Card className="p-4 rounded-xl border-slate-200/80 shadow-sm hover:border-violet-200 hover:shadow transition">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                    {(c.name || "M").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 truncate">{c.lastMessage || ""}</p>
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
    </div>
  );
}