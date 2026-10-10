import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Send, Loader2, Mail, Archive } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";

export default function SupportConversation({ message, onBack, onReplied, onArchive }) {
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async () => {
    if (!reply.trim()) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/functions/reply-support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message_id: message.id, reply_body: reply.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send reply");
      onReplied(message.id, reply.trim());
      setReply("");
    } catch (e) {
      setError(e.message);
    }
    setSending(false);
  };

  const dateLabel = new Date(message.created_date).toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-3 border-b border-slate-200 bg-white sticky top-0 z-10">
        <button onClick={onBack} className="p-1.5 -ml-1 rounded-lg hover:bg-slate-100 transition">
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-900 truncate">{message.name}</p>
          <p className="text-xs text-slate-500 truncate">{message.email}</p>
        </div>
        {message.status === "replied" && (
          <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">Replied</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-xs text-slate-400">{dateLabel}</div>
        <div className="bg-slate-50 rounded-2xl p-4">
          <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">{message.message}</p>
        </div>

        {message.reply_body && (
          <div className="ml-8">
            <p className="text-xs font-medium text-slate-400 mb-1.5">Your reply</p>
            <div className="bg-slate-900 text-white rounded-2xl p-4">
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.reply_body}</p>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-slate-200 bg-white p-3 space-y-2">
        {error && <p className="text-xs text-rose-500 px-1">{error}</p>}
        <Textarea
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          placeholder="Type your reply…"
          className="min-h-[80px] resize-none text-sm"
          disabled={sending}
        />
        <div className="flex items-center gap-2">
          <Button
            onClick={handleSend}
            disabled={sending || !reply.trim()}
            className="flex-1"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {sending ? "Sending…" : "Send reply"}
          </Button>
          {message.status !== "archived" && (
            <Button variant="outline" onClick={onArchive} disabled={sending}>
              <Archive className="w-4 h-4" />
            </Button>
          )}
        </div>
        <p className="text-[11px] text-slate-400 flex items-center gap-1 px-1">
          <Mail className="w-3 h-3" />
          Reply sends from "Lies Buster Support" — your email stays private.
        </p>
      </div>
    </div>
  );
}